require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-for-blogging-platform-987';

// Middleware
app.use(express.json());
app.use(cookieParser());
app.use(cors({
  origin: true,
  credentials: true
}));

// Serve static assets from public folder
app.use(express.static(path.join(__dirname, 'public')));

// Authentication Middleware
async function authenticateToken(req, res, next) {
  const token = req.cookies.token;
  if (!token) {
    return res.status(401).json({ error: 'Access denied. Please log in.' });
  }

  try {
    const verified = jwt.verify(token, JWT_SECRET);
    const user = await db.getUserById(verified.id);
    if (!user) {
      return res.status(401).json({ error: 'User no longer exists.' });
    }
    req.user = { id: user.id, username: user.username };
    next();
  } catch (err) {
    res.clearCookie('token');
    return res.status(403).json({ error: 'Invalid or expired session. Please log in again.' });
  }
}

// Optional Auth Middleware for optional authorization (e.g. tracking active session if logged in)
async function optionalAuthenticate(req, res, next) {
  const token = req.cookies.token;
  if (token) {
    try {
      const verified = jwt.verify(token, JWT_SECRET);
      const user = await db.getUserById(verified.id);
      if (user) {
        req.user = { id: user.id, username: user.username };
      }
    } catch (err) {
      res.clearCookie('token');
    }
  }
  next();
}

// ----------------- AUTH ROUTES -----------------

// POST /api/auth/register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required.' });
    }

    if (username.length < 3 || password.length < 6) {
      return res.status(400).json({ error: 'Username must be at least 3 characters and password at least 6 characters.' });
    }

    const existingUser = await db.getUserByUsername(username);
    if (existingUser) {
      return res.status(400).json({ error: 'Username is already taken.' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = {
      id: crypto.randomUUID(),
      username: username.trim(),
      passwordHash
    };

    await db.createUser(newUser);

    // Issue JWT cookie immediately on registration
    const token = jwt.sign({ id: newUser.id, username: newUser.username }, JWT_SECRET, { expiresIn: '7d' });
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.status(201).json({ user: { id: newUser.id, username: newUser.username } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/auth/login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required.' });
    }

    const user = await db.getUserByUsername(username);
    if (!user) {
      return res.status(400).json({ error: 'Invalid username or password.' });
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      return res.status(400).json({ error: 'Invalid username or password.' });
    }

    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '7d' });
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.json({ user: { id: user.id, username: user.username } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/auth/logout
app.post('/api/auth/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logged out successfully' });
});

// GET /api/auth/me
app.get('/api/auth/me', optionalAuthenticate, (req, res) => {
  if (req.user) {
    res.json({ user: req.user });
  } else {
    res.json({ user: null });
  }
});

// ----------------- BLOG POST ROUTES -----------------

// GET /api/posts (includes optional search query ?search= and category filtration)
app.get('/api/posts', optionalAuthenticate, async (req, res) => {
  try {
    let posts = await db.getPosts();
    const search = req.query.search;
    const category = req.query.category;

    // Filter by bookmarks if Saved category requested
    if (category && category.toLowerCase() === 'saved') {
      if (!req.user) {
        return res.json([]); // Return empty list if not logged in
      }
      posts = posts.filter(p => p.bookmarks && p.bookmarks.includes(req.user.id));
    } else if (category && category !== 'All') {
      posts = posts.filter(p => p.category.toLowerCase() === category.toLowerCase());
    }

    if (search) {
      const query = search.toLowerCase();
      posts = posts.filter(p => 
        p.title.toLowerCase().includes(query) || 
        p.content.toLowerCase().includes(query) ||
        p.authorName.toLowerCase().includes(query)
      );
    }

    res.json(posts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// GET /api/posts/:id
app.get('/api/posts/:id', async (req, res) => {
  try {
    const post = await db.getPostById(req.params.id);
    if (!post) {
      return res.status(404).json({ error: 'Post not found.' });
    }
    res.json(post);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/posts
app.post('/api/posts', authenticateToken, async (req, res) => {
  try {
    const { title, content, category, coverImage } = req.body;

    if (!title || !content) {
      return res.status(400).json({ error: 'Title and content are required.' });
    }

    // Helper: calculate read time based on word count (approx. 200 words per minute)
    const words = content.trim().split(/\s+/).length;
    const minutes = Math.max(1, Math.ceil(words / 200));
    const readTime = `${minutes} min read`;

    // High quality default cover images if user doesn't provide one
    const defaultImages = [
      'https://images.unsplash.com/photo-1516116211223-5c359a36298a?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=800&auto=format&fit=crop&q=80'
    ];
    const resolvedCover = coverImage && coverImage.trim() 
      ? coverImage.trim() 
      : defaultImages[Math.floor(Math.random() * defaultImages.length)];

    const newPost = {
      id: crypto.randomUUID(),
      title: title.trim(),
      content: content,
      authorId: req.user.id,
      authorName: req.user.username,
      category: category && category.trim() ? category.trim() : 'General',
      coverImage: resolvedCover,
      readTime,
      createdAt: new Date().toISOString()
    };

    await db.createPost(newPost);
    res.status(201).json(newPost);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// PUT /api/posts/:id
app.put('/api/posts/:id', authenticateToken, async (req, res) => {
  try {
    const { title, content, category, coverImage } = req.body;
    const post = await db.getPostById(req.params.id);

    if (!post) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    // Verify ownership
    if (post.authorId !== req.user.id) {
      return res.status(403).json({ error: 'You are not authorized to edit this post.' });
    }

    if (!title || !content) {
      return res.status(400).json({ error: 'Title and content are required.' });
    }

    const words = content.trim().split(/\s+/).length;
    const minutes = Math.max(1, Math.ceil(words / 200));
    const readTime = `${minutes} min read`;

    const updatedPost = await db.updatePost(req.params.id, {
      title: title.trim(),
      content,
      category: category && category.trim() ? category.trim() : 'General',
      coverImage: coverImage && coverImage.trim() ? coverImage.trim() : post.coverImage,
      readTime
    });

    res.json(updatedPost);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// DELETE /api/posts/:id
app.delete('/api/posts/:id', authenticateToken, async (req, res) => {
  try {
    const post = await db.getPostById(req.params.id);
    if (!post) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    // Verify ownership
    if (post.authorId !== req.user.id) {
      return res.status(403).json({ error: 'You are not authorized to delete this post.' });
    }

    await db.deletePost(req.params.id);
    res.json({ message: 'Post and its comments deleted successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/posts/:id/like
app.post('/api/posts/:id/like', authenticateToken, async (req, res) => {
  try {
    const result = await db.togglePostLike(req.params.id, req.user.id);
    if (!result) {
      return res.status(404).json({ error: 'Post not found.' });
    }
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/posts/:id/bookmark
app.post('/api/posts/:id/bookmark', authenticateToken, async (req, res) => {
  try {
    const result = await db.togglePostBookmark(req.params.id, req.user.id);
    if (!result) {
      return res.status(404).json({ error: 'Post not found.' });
    }
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// ----------------- COMMENT ROUTES -----------------

// GET /api/posts/:id/comments
app.get('/api/posts/:id/comments', async (req, res) => {
  try {
    const comments = await db.getCommentsByPostId(req.params.id);
    res.json(comments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// POST /api/posts/:id/comments
app.post('/api/posts/:id/comments', authenticateToken, async (req, res) => {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ error: 'Comment content cannot be empty.' });
    }

    const post = await db.getPostById(req.params.id);
    if (!post) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    const newComment = {
      id: crypto.randomUUID(),
      postId: req.params.id,
      authorId: req.user.id,
      authorName: req.user.username,
      content: content.trim(),
      createdAt: new Date().toISOString()
    };

    await db.createComment(newComment);
    res.status(201).json(newComment);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// DELETE /api/comments/:id
app.delete('/api/comments/:id', authenticateToken, async (req, res) => {
  try {
    // There isn't a direct getCommentById, but we can verify ownership by deleting and returning success
    // Wait, let's verify by retrieving the comments first or reading from database to protect unauthorized deletes.
    // Let's implement comment owner verification. We will fetch comments of the post to find it.
    const database = require('./data.json'); // We can inspect the file or just filter.
    // To keep it clean and modular in db.js, let's load db first.
    // Let's read the full db file to verify:
    const data = await require('fs').promises.readFile(path.join(__dirname, 'data.json'), 'utf8');
    const dbData = JSON.parse(data);
    const comment = dbData.comments.find(c => c.id === req.params.id);

    if (!comment) {
      return res.status(404).json({ error: 'Comment not found.' });
    }

    // A user can delete their own comment, OR the author of the post can delete any comment on their post!
    const post = dbData.posts.find(p => p.id === comment.postId);
    const isCommentAuthor = comment.authorId === req.user.id;
    const isPostAuthor = post && post.authorId === req.user.id;

    if (!isCommentAuthor && !isPostAuthor) {
      return res.status(403).json({ error: 'You are not authorized to delete this comment.' });
    }

    await db.deleteComment(req.params.id);
    res.json({ message: 'Comment deleted successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Catch-all route to serve the HTML file (for clean front-end route support)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start Server
app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(`  🚀 Blog Platform server running on port ${PORT}`);
  console.log(`  🔗 Access App at: http://localhost:${PORT}`);
  console.log(`==================================================`);
});
