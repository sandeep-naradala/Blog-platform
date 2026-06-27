const fs = require('fs').promises;
const path = require('path');

const DB_FILE = path.join(__dirname, 'data.json');

// Initialize database with schema and 20 realistic articles
async function initDb(force = false) {
  try {
    if (force) throw new Error('Force seeding');
    await fs.access(DB_FILE);
  } catch (error) {
    const seedData = {
      users: [
        {
          id: "seed-user-1",
          username: "alice_dev",
          passwordHash: "$2a$10$Uv0pDlhb1F18u0w7vEbeG.jKqP1J7U.Q5eMvN7.K.sF/O0l15Yx6O" // "password123"
        },
        {
          id: "seed-user-2",
          username: "marcus_designer",
          passwordHash: "$2a$10$Uv0pDlhb1F18u0w7vEbeG.jKqP1J7U.Q5eMvN7.K.sF/O0l15Yx6O" // "password123"
        },
        {
          id: "seed-user-3",
          username: "sarah_writer",
          passwordHash: "$2a$10$Uv0pDlhb1F18u0w7vEbeG.jKqP1J7U.Q5eMvN7.K.sF/O0l15Yx6O" // "password123"
        },
        {
          id: "seed-user-4",
          username: "alex_ops",
          passwordHash: "$2a$10$Uv0pDlhb1F18u0w7vEbeG.jKqP1J7U.Q5eMvN7.K.sF/O0l15Yx6O" // "password123"
        }
      ],
      posts: [
        {
          id: "post-1",
          title: "Designing the Perfect Sleek Dark Mode Interface",
          content: "Dark mode has evolved from a developer preference into an essential visual design standard. To design a perfect dark interface, you must avoid pure black (#000000) for surfaces as it creates extreme contrast that causes eye strain. Instead, use dark slates and rich grays (#121214, #1a1a24), then overlay subtle drop shadows and translucent glassmorphism borders. Add glowing gradient accents (like indigos and cyans) to draw attention to interactive call-to-actions. What are your favorite dark mode palettes?",
          authorId: "seed-user-2",
          authorName: "marcus_designer",
          category: "Design",
          coverImage: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80",
          readTime: "4 min read",
          likes: ["seed-user-1", "seed-user-3"],
          bookmarks: ["seed-user-1"],
          createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString()
        },
        {
          id: "post-2",
          title: "Building High-Performance Vanilla JS Web Applications",
          content: "In a world dominated by heavy Javascript frameworks, there is immense value in returning to modern vanilla JS. By utilizing semantic HTML5 structure, modular CSS variables, and clean, declarative rendering in vanilla JavaScript, you can achieve lightning-fast loading speeds and perfect SEO rankings. Native web APIs have caught up significantly: with Custom Elements, modern selectors, and native transitions, writing clean single-page apps without framework overhead has never been easier.",
          authorId: "seed-user-1",
          authorName: "alice_dev",
          category: "Development",
          coverImage: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=80",
          readTime: "6 min read",
          likes: ["seed-user-2"],
          bookmarks: ["seed-user-2"],
          createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString()
        },
        {
          id: "post-3",
          title: "Understanding Container Security and Docker Sandboxing",
          content: "Securing your containerized applications starts at build time. When writing Dockerfiles, never run applications as the root user; instead, create a dedicated system user group and toggle to it before execution. Keep your base images minimal by choosing Distroless or Alpine Linux configurations to minimize vulnerabilities. Restrict container runtime capabilities by disabling read-write access to core operating system paths and utilizing security profiles.",
          authorId: "seed-user-4",
          authorName: "alex_ops",
          category: "Technology",
          coverImage: "https://images.unsplash.com/photo-1607799279861-4dd421887fb3?w=800&auto=format&fit=crop&q=80",
          readTime: "8 min read",
          likes: ["seed-user-1", "seed-user-2", "seed-user-3"],
          bookmarks: [],
          createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString()
        },
        {
          id: "post-4",
          title: "10 Essential Git Commands Beyond Pull and Push",
          content: "Most developers stick to basic git pull, commit, and push routines. But Git offers powerful utilities to rescue you from bad configurations. Commands like 'git cherry-pick' let you cherry-pick specific commit hashes into your current branch. 'git commit --amend' allows you to modify the most recent commit messages or append files you forgot. If you need to trace who introduced a specific bug, 'git bisect' performs binary search across commits to pinpoint the breakdown. Learn these commands to boost efficiency.",
          authorId: "seed-user-1",
          authorName: "alice_dev",
          category: "Development",
          coverImage: "https://images.unsplash.com/photo-1556075761-42d2de941a2e?w=800&auto=format&fit=crop&q=80",
          readTime: "5 min read",
          likes: ["seed-user-3", "seed-user-4"],
          bookmarks: ["seed-user-4"],
          createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: "post-5",
          title: "Typography Rules for Modern Web Editorial Layouts",
          content: "Typography forms the foundation of modern digital design. Editorial websites require hierarchy and comfortable line widths (60 to 75 characters per line). Choose fonts that contrast well: pair elegant display families (like Outfit or Playfair) for headlines with clean, highly readable geometric sans-serifs (like Inter) for body text. Utilize responsive fluid typography ratios using CSS clamp calculations to scale size based on viewport sizes.",
          authorId: "seed-user-2",
          authorName: "marcus_designer",
          category: "Design",
          coverImage: "https://images.unsplash.com/photo-1561070791-26c113006238?w=800&auto=format&fit=crop&q=80",
          readTime: "5 min read",
          likes: ["seed-user-3"],
          bookmarks: ["seed-user-1"],
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: "post-6",
          title: "Demystifying JSON Web Tokens (JWT) for App Authorization",
          content: "Authentication secures server endpoints, and JWTs represent the industry standard. A token comprises three parts: a Header defining algorithm settings, a Payload containing user claims (e.g. usernames and roles), and a Signature verifying issuer integrity. Always verify signatures using custom cryptographic keys stored inside environment files. Set tight expiration times and use HTTP-only, secure, same-site cookies to block cross-site scripting (XSS) attacks.",
          authorId: "seed-user-1",
          authorName: "alice_dev",
          category: "Technology",
          coverImage: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80",
          readTime: "7 min read",
          likes: ["seed-user-4", "seed-user-2"],
          bookmarks: [],
          createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: "post-7",
          title: "How to Build an Intentional Writing Habit Everyday",
          content: "Writing consistently is more about systems than inspiration. Start by setting aside a specific 15-minute slot every morning. Remove all notifications, use minimalist writing tools that display only text, and write without editing first. Maintain an 'idea log' where you write down short prompts throughout the day so you never face a blank canvas. Over time, your vocabulary and creative layouts will develop automatically.",
          authorId: "seed-user-3",
          authorName: "sarah_writer",
          category: "Writing",
          coverImage: "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800&auto=format&fit=crop&q=80",
          readTime: "4 min read",
          likes: ["seed-user-1", "seed-user-2"],
          bookmarks: ["seed-user-2"],
          createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: "post-8",
          title: "Mastering CSS Grid: 5 Patterns You Need to Know",
          content: "CSS Grid revolutionized web grids. One powerful grid layout is the auto-fit card collection: 'grid-template-columns: repeat(auto-fit, minmax(300px, 1fr))'. Another pattern is the editorial article layout where side margins are computed automatically using grid-column tracks. With subgrid, elements nested inside grid items can align with the parent grid. Learn these configurations to reduce layout markup.",
          authorId: "seed-user-2",
          authorName: "marcus_designer",
          category: "Design",
          coverImage: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800&auto=format&fit=crop&q=80",
          readTime: "6 min read",
          likes: ["seed-user-1", "seed-user-4"],
          bookmarks: ["seed-user-1"],
          createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: "post-9",
          title: "Migrating Legacy Codebases to TypeScript in 2026",
          content: "TypeScript migration can feel overwhelming for large codebases. The best approach is incremental adoption. Start by adding 'allowJs: true' and 'checkJs: false' in your compiler properties. Next, configure strict mode to false and begin adding types to core database helper modules. Rename folders sequentially from .js to .ts, and use declaration files for packages that lack official type sets.",
          authorId: "seed-user-1",
          authorName: "alice_dev",
          category: "Development",
          coverImage: "https://images.unsplash.com/photo-1618401471353-b98aedd07871?w=800&auto=format&fit=crop&q=80",
          readTime: "9 min read",
          likes: ["seed-user-4"],
          bookmarks: [],
          createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: "post-10",
          title: "The Shift to Edge Computing and Serverless Databases",
          content: "Server architecture is shifting closer to the user. Edge computing runs runtime logic inside servers located near viewports. When paired with serverless databases, queries execute in milliseconds without scaling bottlenecks. This pattern simplifies deployment, reduces operational cost, and ensures consistent speeds worldwide.",
          authorId: "seed-user-4",
          authorName: "alex_ops",
          category: "Technology",
          coverImage: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&auto=format&fit=crop&q=80",
          readTime: "7 min read",
          likes: ["seed-user-1", "seed-user-3"],
          bookmarks: ["seed-user-3"],
          createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: "post-11",
          title: "Overcoming Creative Blocks: Strategies for Content Creators",
          content: "Creative block is a common challenge. Often, it comes from editing while writing. Separate brainstorming sessions from writing sessions. Sketch structures on paper first, read content from unrelated industries for fresh perspectives, and allow drafts to sit for a day before editing. Consistency builds creative confidence.",
          authorId: "seed-user-3",
          authorName: "sarah_writer",
          category: "Writing",
          coverImage: "https://images.unsplash.com/photo-1517842645767-c639042777db?w=800&auto=format&fit=crop&q=80",
          readTime: "5 min read",
          likes: ["seed-user-2"],
          bookmarks: [],
          createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: "post-12",
          title: "A Complete Guide to CSS Custom Properties",
          content: "CSS variables are dynamic, unlike preprocessor variables. They are resolved at runtime and follow CSS cascading rules. You can update variable values dynamically inside JavaScript using 'setProperty'. This simplifies theme switching, layout spacing shifts, and localized animations. Use them to write modular stylesheets.",
          authorId: "seed-user-2",
          authorName: "marcus_designer",
          category: "Design",
          coverImage: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800&auto=format&fit=crop&q=80",
          readTime: "6 min read",
          likes: ["seed-user-1"],
          bookmarks: [],
          createdAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: "post-13",
          title: "Introduction to Unit Testing in Node.js Applications",
          content: "Testing ensures software reliability. Good tests are isolated and test single behaviors. Use built-in libraries or frameworks like Jest or Vitest to structure tests. Mock database queries and external services to test system handlers reliably under edge cases.",
          authorId: "seed-user-1",
          authorName: "alice_dev",
          category: "Development",
          coverImage: "https://images.unsplash.com/photo-1580927757342-6ee54f21c278?w=800&auto=format&fit=crop&q=80",
          readTime: "5 min read",
          likes: ["seed-user-4"],
          bookmarks: [],
          createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: "post-14",
          title: "SRE Best Practices: Managing Error Budgets Safely",
          content: "Site Reliability Engineering balances speed and stability. An error budget sets the acceptable downtime (e.g. 0.01%). If a service breaches this budget, new feature rollouts pause to prioritize bug fixes. This aligns product developers and ops engineers around system health.",
          authorId: "seed-user-4",
          authorName: "alex_ops",
          category: "Technology",
          coverImage: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop&q=80",
          readTime: "8 min read",
          likes: ["seed-user-1"],
          bookmarks: [],
          createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: "post-15",
          title: "The Art of Editing: Refining Your Drafts Into Gold",
          content: "Writing is editing. First drafts lay down ideas, while editing shapes them. Start by reviewing layout logic: make sure headers transition smoothly. Next, cut redundant words, vary sentence structures, and verify facts. Read drafts aloud to check readability.",
          authorId: "seed-user-3",
          authorName: "sarah_writer",
          category: "Writing",
          coverImage: "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800&auto=format&fit=crop&q=80",
          readTime: "5 min read",
          likes: ["seed-user-2"],
          bookmarks: [],
          createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: "post-16",
          title: "Designing Accessible Interfaces: Contrast and Focus",
          content: "Web accessibility (a11y) is essential. Focus indicators are critical for keyboard navigation; never use 'outline: none' without custom focus styles. Color contrast ratios must meet WCAG AA standards (4.5:1 for body text). Use semantic HTML so assistive tools read content structures accurately.",
          authorId: "seed-user-2",
          authorName: "marcus_designer",
          category: "Design",
          coverImage: "https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?w=800&auto=format&fit=crop&q=80",
          readTime: "6 min read",
          likes: ["seed-user-1", "seed-user-3"],
          bookmarks: [],
          createdAt: new Date(Date.now() - 16 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: "post-17",
          title: "Building Real-time Features with WebSockets in Node",
          content: "WebSockets enable bi-directional, persistent server-client channels, unlike polling. Use WebSockets for chats, live notifications, or collaborative tools. In Node, utilize raw ws blocks for lightweight setups, and implement heartbeats to clean up disconnected clients safely.",
          authorId: "seed-user-1",
          authorName: "alice_dev",
          category: "Development",
          coverImage: "https://images.unsplash.com/photo-1544256718-3bcf237f3974?w=800&auto=format&fit=crop&q=80",
          readTime: "8 min read",
          likes: ["seed-user-4"],
          bookmarks: [],
          createdAt: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: "post-18",
          title: "Understanding CSS Containment and Rendering Speed",
          content: "CSS containment speeds up rendering. By using 'contain: content', you tell the browser that an element's changes won't affect other page areas. This localizes layout and paint recalculations, boosting performance on complex layouts with dynamic content.",
          authorId: "seed-user-2",
          authorName: "marcus_designer",
          category: "Design",
          coverImage: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800&auto=format&fit=crop&q=80",
          readTime: "5 min read",
          likes: [],
          bookmarks: [],
          createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: "post-19",
          title: "Why Code Reviews Are Critical for Software Teams",
          content: "Code reviews improve code quality and share knowledge. Review code for readability and edge cases. Keep reviews positive and collaborative; use reviews as learning opportunities to build team trust and maintain a healthy codebase.",
          authorId: "seed-user-1",
          authorName: "alice_dev",
          category: "General",
          coverImage: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&auto=format&fit=crop&q=80",
          readTime: "4 min read",
          likes: ["seed-user-2", "seed-user-3"],
          bookmarks: [],
          createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: "post-20",
          title: "The Importance of Writing Clean Commit Messages",
          content: "Git logs document your project's history. Write clear commit messages to help team members trace context. Use the imperative mood in subject lines (e.g. 'Add comment list routing') and explain the 'why' and 'what' in body paragraphs.",
          authorId: "seed-user-3",
          authorName: "sarah_writer",
          category: "Writing",
          coverImage: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=80",
          readTime: "4 min read",
          likes: ["seed-user-1"],
          bookmarks: [],
          createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
        }
      ],
      comments: [
        {
          id: "comment-1",
          postId: "post-1",
          authorId: "seed-user-1",
          authorName: "alice_dev",
          content: "Absolutely agree on avoiding pure black! I've been experimenting with deep slate and midnight blue tones lately, and the readability is so much better.",
          createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString()
        },
        {
          id: "comment-2",
          postId: "post-2",
          authorId: "seed-user-2",
          authorName: "marcus_designer",
          content: "Vanilla JS is so refreshing. It's incredible how clean standard CSS transitions feel when you aren't fighting virtual DOM reconciliation updates.",
          createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
        }
      ]
    };
    await fs.writeFile(DB_FILE, JSON.stringify(seedData, null, 2), 'utf8');
  }
}

async function readDb() {
  await initDb();
  const data = await fs.readFile(DB_FILE, 'utf8');
  return JSON.parse(data);
}

async function writeDb(data) {
  await fs.writeFile(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
}

// User helper methods
async function getUsers() {
  const db = await readDb();
  return db.users;
}

async function getUserById(id) {
  const users = await getUsers();
  return users.find(u => u.id === id);
}

async function getUserByUsername(username) {
  const users = await getUsers();
  return users.find(u => u.username.toLowerCase() === username.toLowerCase());
}

async function createUser(user) {
  const db = await readDb();
  db.users.push(user);
  await writeDb(db);
  return user;
}

// Post helper methods
async function getPosts() {
  const db = await readDb();
  return db.posts;
}

async function getPostById(id) {
  const posts = await getPosts();
  return posts.find(p => p.id === id);
}

async function createPost(post) {
  const db = await readDb();
  // Ensure default structures are present
  post.likes = post.likes || [];
  post.bookmarks = post.bookmarks || [];
  db.posts.unshift(post);
  await writeDb(db);
  return post;
}

async function updatePost(id, updatedFields) {
  const db = await readDb();
  const index = db.posts.findIndex(p => p.id === id);
  if (index === -1) return null;

  db.posts[index] = { ...db.posts[index], ...updatedFields, id };
  await writeDb(db);
  return db.posts[index];
}

async function deletePost(id) {
  const db = await readDb();
  const postIndex = db.posts.findIndex(p => p.id === id);
  if (postIndex === -1) return false;

  db.posts.splice(postIndex, 1);
  db.comments = db.comments.filter(c => c.postId !== id);

  await writeDb(db);
  return true;
}

// Reactions & Bookmarks helper logic
async function togglePostLike(postId, userId) {
  const db = await readDb();
  const index = db.posts.findIndex(p => p.id === postId);
  if (index === -1) return null;

  const post = db.posts[index];
  post.likes = post.likes || [];
  
  const userIdx = post.likes.indexOf(userId);
  if (userIdx === -1) {
    post.likes.push(userId);
  } else {
    post.likes.splice(userIdx, 1);
  }

  await writeDb(db);
  return { likesCount: post.likes.length, isLiked: userIdx === -1 };
}

async function togglePostBookmark(postId, userId) {
  const db = await readDb();
  const index = db.posts.findIndex(p => p.id === postId);
  if (index === -1) return null;

  const post = db.posts[index];
  post.bookmarks = post.bookmarks || [];
  
  const userIdx = post.bookmarks.indexOf(userId);
  if (userIdx === -1) {
    post.bookmarks.push(userId);
  } else {
    post.bookmarks.splice(userIdx, 1);
  }

  await writeDb(db);
  return { isBookmarked: userIdx === -1 };
}

// Comment helper methods
async function getCommentsByPostId(postId) {
  const db = await readDb();
  return db.comments
    .filter(c => c.postId === postId)
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
}

async function createComment(comment) {
  const db = await readDb();
  db.comments.push(comment);
  await writeDb(db);
  return comment;
}

async function deleteComment(id) {
  const db = await readDb();
  const index = db.comments.findIndex(c => c.id === id);
  if (index === -1) return false;

  db.comments.splice(index, 1);
  await writeDb(db);
  return true;
}

module.exports = {
  initDb,
  getUsers,
  getUserById,
  getUserByUsername,
  createUser,
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  togglePostLike,
  togglePostBookmark,
  getCommentsByPostId,
  createComment,
  deleteComment
};
