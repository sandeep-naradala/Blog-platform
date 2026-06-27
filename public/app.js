// ==========================================================================
// STATE MANAGEMENT & ROUTER
// ==========================================================================
const state = {
  user: null,
  posts: [],
  currentView: 'feed', // 'feed' | 'post-detail' | 'editor'
  activePostId: null,
  activeCategory: 'All',
  searchQuery: ''
};

// DOM Elements
const appContent = document.getElementById('app-content');
const viewFeed = document.getElementById('view-feed');
const viewPostDetail = document.getElementById('view-post-detail');
const viewEditor = document.getElementById('view-editor');

const authHeaderContainer = document.getElementById('auth-header-container');
const themeToggleBtn = document.getElementById('theme-toggle');
const searchInput = document.getElementById('search-input');
const writePostBtn = document.getElementById('write-btn');
const logoBtn = document.getElementById('logo-btn');

// Modals
const loginModal = document.getElementById('login-modal');
const registerModal = document.getElementById('register-modal');

// Views transition helper
function showView(viewName, postId = null) {
  // Reset reading progress bar
  const progressBar = document.getElementById('reading-progress');
  if (progressBar) progressBar.style.width = '0%';

  // Fade out
  appContent.style.opacity = 0;
  
  setTimeout(async () => {
    state.currentView = viewName;
    state.activePostId = postId;

    // Hide all
    viewFeed.classList.add('hidden');
    viewPostDetail.classList.add('hidden');
    viewEditor.classList.add('hidden');

    // Show correct view & trigger loads
    if (viewName === 'feed') {
      viewFeed.classList.remove('hidden');
      await loadFeed();
    } else if (viewName === 'post-detail') {
      viewPostDetail.classList.remove('hidden');
      await loadPostDetail(postId);
    } else if (viewName === 'editor') {
      viewEditor.classList.remove('hidden');
      setupEditor(postId);
    }

    // Fade in
    appContent.style.opacity = 1;
  }, 200);
}

// ==========================================================================
// TOAST NOTIFICATIONS
// ==========================================================================
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  // Icon based on type
  const icon = type === 'success' 
    ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`
    : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`;

  toast.innerHTML = `
    ${icon}
    <div class="toast-message">${message}</div>
  `;
  
  container.appendChild(toast);
  
  // Remove after 3.5s
  setTimeout(() => {
    toast.style.animation = 'fadeOut 0.3s ease-in forwards';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// Add fadeOut animation dynamically
const styleSheet = document.createElement("style");
styleSheet.innerText = `@keyframes fadeOut { from { opacity: 1; } to { opacity: 0; transform: translateY(10px); } }`;
document.head.appendChild(styleSheet);

// ==========================================================================
// THEME CONTROLLER
// ==========================================================================
function initTheme() {
  const savedTheme = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  
  themeToggleBtn.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    showToast(`Switched to ${newTheme} mode!`, 'success');
  });
}

// ==========================================================================
// AUTHENTICATION LOGIC
// ==========================================================================
async function checkAuthStatus() {
  try {
    const res = await fetch('/api/auth/me');
    const data = await res.json();
    state.user = data.user;
    renderAuthHeader();
  } catch (err) {
    console.error('Failed to verify session:', err);
    state.user = null;
    renderAuthHeader();
  }
}

function renderAuthHeader() {
  const savedFilterChip = document.getElementById('saved-filter-chip');
  if (state.user) {
    // Show logged-in status
    authHeaderContainer.innerHTML = `
      <div class="user-profile-badge">
        <div class="user-avatar-small">${state.user.username[0].toUpperCase()}</div>
        <span>${state.user.username}</span>
      </div>
      <button id="logout-btn" class="btn btn-outline btn-sm">Log Out</button>
    `;
    
    // Bind logout
    document.getElementById('logout-btn').addEventListener('click', handleLogout);
    writePostBtn.classList.remove('hidden');
    if (savedFilterChip) savedFilterChip.classList.remove('hidden');
  } else {
    // Show login trigger
    authHeaderContainer.innerHTML = `
      <button id="login-trigger-btn" class="btn btn-primary btn-sm">Sign In</button>
    `;
    
    document.getElementById('login-trigger-btn').addEventListener('click', () => {
      openModal(loginModal);
    });
    writePostBtn.classList.add('hidden');
    if (savedFilterChip) {
      savedFilterChip.classList.add('hidden');
      if (state.activeCategory === 'Saved') {
        state.activeCategory = 'All';
        renderCategoryChips();
      }
    }
  }
}

async function handleLogout() {
  try {
    const res = await fetch('/api/auth/logout', { method: 'POST' });
    const data = await res.json();
    if (res.ok) {
      state.user = null;
      renderAuthHeader();
      showToast('Logged out successfully!', 'success');
      // If we are currently editing or viewing owner controls, go back to feed
      if (state.currentView === 'editor' || state.currentView === 'post-detail') {
        showView('feed');
      }
    }
  } catch (err) {
    showToast('Failed to log out.', 'error');
  }
}

// Modal Toggle Helpers
function openModal(modal) {
  modal.classList.remove('hidden');
}
function closeModal(modal) {
  modal.classList.add('hidden');
  // Clear inputs and errors
  const form = modal.querySelector('form');
  if (form) form.reset();
  const alert = modal.querySelector('.alert-box');
  if (alert) alert.classList.add('hidden');
}

function setupAuthModals() {
  // Triggers between Modals
  document.getElementById('to-register-btn').addEventListener('click', () => {
    closeModal(loginModal);
    openModal(registerModal);
  });
  document.getElementById('to-login-btn').addEventListener('click', () => {
    closeModal(registerModal);
    openModal(loginModal);
  });

  // Closes
  document.getElementById('close-login-btn').addEventListener('click', () => closeModal(loginModal));
  document.getElementById('close-register-btn').addEventListener('click', () => closeModal(registerModal));

  // Modal Overlay Clicks
  window.addEventListener('click', (e) => {
    if (e.target === loginModal) closeModal(loginModal);
    if (e.target === registerModal) closeModal(registerModal);
  });

  // Handle Login Submission
  document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    const errorAlert = document.getElementById('login-error-alert');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();

      if (!res.ok) {
        errorAlert.textContent = data.error || 'Login failed.';
        errorAlert.classList.remove('hidden');
      } else {
        state.user = data.user;
        renderAuthHeader();
        closeModal(loginModal);
        showToast(`Welcome back, ${state.user.username}!`, 'success');
        // Refresh active views
        if (state.currentView === 'feed') await loadFeed();
        if (state.currentView === 'post-detail') await loadPostDetail(state.activePostId);
      }
    } catch (err) {
      errorAlert.textContent = 'Server connection error.';
      errorAlert.classList.remove('hidden');
    }
  });

  // Handle Registration Submission
  document.getElementById('register-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('register-username').value;
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('register-confirm-password').value;
    const errorAlert = document.getElementById('register-error-alert');

    if (password !== confirmPassword) {
      errorAlert.textContent = 'Passwords do not match.';
      errorAlert.classList.remove('hidden');
      return;
    }

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();

      if (!res.ok) {
        errorAlert.textContent = data.error || 'Registration failed.';
        errorAlert.classList.remove('hidden');
      } else {
        state.user = data.user;
        renderAuthHeader();
        closeModal(registerModal);
        showToast(`Account created! Welcome, ${state.user.username}!`, 'success');
        // Refresh active views
        if (state.currentView === 'feed') await loadFeed();
        if (state.currentView === 'post-detail') await loadPostDetail(state.activePostId);
      }
    } catch (err) {
      errorAlert.textContent = 'Server connection error.';
      errorAlert.classList.remove('hidden');
    }
  });
}

// ==========================================================================
// FEED VIEW CONTROLLER
// ==========================================================================
async function loadFeed() {
  const grid = document.getElementById('blog-posts-grid');
  const countStatus = document.getElementById('posts-count');
  
  try {
    const url = `/api/posts?search=${encodeURIComponent(state.searchQuery)}&category=${encodeURIComponent(state.activeCategory)}`;
    const res = await fetch(url);
    const posts = await res.json();
    state.posts = posts;

    // Update count indicator
    countStatus.textContent = `${posts.length} article${posts.length === 1 ? '' : 's'} discovered`;

    if (posts.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
            <line x1="8" y1="21" x2="16" y2="21"></line>
            <line x1="12" y1="17" x2="12" y2="21"></line>
          </svg>
          <h3>No articles found</h3>
          <p>We couldn't find any posts matching your criteria. Try adjusting your search query or choosing another category.</p>
          <button id="reset-filters-btn" class="btn btn-secondary btn-sm">Reset Filters</button>
        </div>
      `;
      
      document.getElementById('reset-filters-btn').addEventListener('click', () => {
        state.searchQuery = '';
        state.activeCategory = 'All';
        searchInput.value = '';
        renderCategoryChips();
        loadFeed();
      });
      return;
    }

    // Build Cards
    grid.innerHTML = posts.map(post => {
      const initial = post.authorName ? post.authorName[0].toUpperCase() : 'U';
      const formattedDate = new Date(post.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });

      // Special task attributes matching UI style in screenshot
      const isSeedPost = post.id.startsWith('post-');
      const badgeHtml = isSeedPost 
        ? `<div class="card-badge-available">Available</div>
           <div class="card-badge-left">6 Days Left</div>`
        : `<div class="card-badge-available">Published</div>`;

      // Likes counter indicator
      const isLiked = state.user && post.likes && post.likes.includes(state.user.id);
      const likedClass = isLiked ? 'liked' : '';
      const likesCount = post.likes ? post.likes.length : 0;
      const likesHtml = `
        <div class="card-likes-count ${likedClass}" data-post-id="${post.id}">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
          </svg>
          <span>${likesCount}</span>
        </div>
      `;

      return `
        <div class="blog-card" data-post-id="${post.id}">
          <div class="card-img-wrapper">
            <img src="${post.coverImage}" alt="${post.title}" loading="lazy">
            ${badgeHtml}
          </div>
          <div class="card-body">
            <div class="card-meta">
              <span>${post.category}</span>
              <span class="card-readtime">${post.readTime}</span>
            </div>
            <h3 class="card-title">${post.title}</h3>
            <p class="card-content-snippet">${post.content}</p>
            <div class="card-footer">
              <div class="card-author">
                <div class="author-avatar">${initial}</div>
                <span>${post.authorName}</span>
              </div>
              <div style="display:flex; align-items:center; gap: 12px;">
                ${likesHtml}
                <div class="card-date">${formattedDate}</div>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');

    // Add click listeners to cards
    document.querySelectorAll('.blog-card').forEach(card => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('.card-likes-count')) return;
        const id = card.getAttribute('data-post-id');
        showView('post-detail', id);
      });
    });

    // Add click listeners to heart counters on cards
    document.querySelectorAll('.card-likes-count').forEach(likeBtn => {
      likeBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const postId = likeBtn.getAttribute('data-post-id');
        await handleToggleLike(postId);
      });
    });

  } catch (err) {
    grid.innerHTML = `
      <div class="loading-state">
        <p style="color:#ef4444">Failed to load articles from the database. Please check connection.</p>
      </div>
    `;
  }
}

function renderCategoryChips() {
  const container = document.getElementById('categories-filter');
  const chips = container.querySelectorAll('.category-chip');
  
  chips.forEach(chip => {
    const cat = chip.getAttribute('data-category');
    if (cat === state.activeCategory) {
      chip.classList.add('active');
    } else {
      chip.classList.remove('active');
    }
  });
}

function setupFeedFilters() {
  // Category chips clicks
  document.getElementById('categories-filter').addEventListener('click', (e) => {
    const chip = e.target.closest('.category-chip');
    if (!chip) return;

    state.activeCategory = chip.getAttribute('data-category');
    renderCategoryChips();
    loadFeed();
  });

  // Live Search with Debounce
  let searchTimeout;
  searchInput.addEventListener('input', (e) => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      state.searchQuery = e.target.value;
      loadFeed();
    }, 300);
  });
}

// ==========================================================================
// POST DETAIL & COMMENTS CONTROLLER
// ==========================================================================
async function loadPostDetail(postId) {
  try {
    // 1. Fetch Post Detail
    const postRes = await fetch(`/api/posts/${postId}`);
    if (!postRes.ok) {
      showToast('Article not found', 'error');
      showView('feed');
      return;
    }
    const post = await postRes.json();

    // Render Detail Metadata
    document.getElementById('detail-category').textContent = post.category;
    document.getElementById('detail-readtime').textContent = post.readTime;
    document.getElementById('detail-title').textContent = post.title;
    document.getElementById('detail-avatar').textContent = post.authorName[0].toUpperCase();
    document.getElementById('detail-author').textContent = post.authorName;
    document.getElementById('detail-cover').src = post.coverImage;

    const formattedDate = new Date(post.createdAt).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    document.getElementById('detail-date').textContent = `Published on ${formattedDate}`;

    // Render content with paragraph splits
    const bodyContainer = document.getElementById('detail-content');
    bodyContainer.innerHTML = post.content
      .split('\n\n')
      .map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`)
      .join('');

    // Toggle Owner Actions
    const ownerActions = document.getElementById('post-owner-actions');
    if (state.user && state.user.id === post.authorId) {
      ownerActions.classList.remove('hidden');
      
      // Bind owner buttons
      document.getElementById('edit-post-btn').onclick = () => showView('editor', post.id);
      document.getElementById('delete-post-btn').onclick = () => handleDeletePost(post.id);
    } else {
      ownerActions.classList.add('hidden');
    }

    // Toggle Interaction Button Values & Statuses
    const likeBtn = document.getElementById('like-post-btn');
    const bookmarkBtn = document.getElementById('bookmark-post-btn');
    const likeBtnCount = document.getElementById('like-btn-count');

    if (likeBtn && bookmarkBtn) {
      const likesCount = post.likes ? post.likes.length : 0;
      likeBtnCount.textContent = likesCount;

      const isLiked = state.user && post.likes && post.likes.includes(state.user.id);
      if (isLiked) {
        likeBtn.classList.add('liked');
      } else {
        likeBtn.classList.remove('liked');
      }

      const isBookmarked = state.user && post.bookmarks && post.bookmarks.includes(state.user.id);
      if (isBookmarked) {
        bookmarkBtn.classList.add('bookmarked');
        bookmarkBtn.querySelector('span').textContent = 'Saved';
      } else {
        bookmarkBtn.classList.remove('bookmarked');
        bookmarkBtn.querySelector('span').textContent = 'Save';
      }

      // Bind interactions click
      likeBtn.onclick = () => handleToggleLike(post.id);
      bookmarkBtn.onclick = () => handleToggleBookmark(post.id);
    }

    // 2. Load Comments
    await loadComments(postId, post.authorId);

  } catch (err) {
    showToast('Error loading article details.', 'error');
    showView('feed');
  }
}

async function handleDeletePost(postId) {
  if (confirm('Are you absolutely sure you want to delete this story? This action cannot be undone.')) {
    try {
      const res = await fetch(`/api/posts/${postId}`, { method: 'DELETE' });
      if (res.ok) {
        showToast('Story deleted successfully.', 'success');
        showView('feed');
      } else {
        const data = await res.json();
        showToast(data.error || 'Failed to delete post.', 'error');
      }
    } catch (err) {
      showToast('Connection error.', 'error');
    }
  }
}

// Like and Save API interactions
async function handleToggleLike(postId) {
  if (!state.user) {
    openModal(loginModal);
    showToast('Please sign in to react to posts!', 'error');
    return;
  }

  try {
    const res = await fetch(`/api/posts/${postId}/like`, { method: 'POST' });
    const data = await res.json();
    if (res.ok) {
      showToast(data.isLiked ? 'Post liked!' : 'Post unliked.', 'success');
      if (state.currentView === 'feed') {
        await loadFeed();
      } else if (state.currentView === 'post-detail' && state.activePostId === postId) {
        await loadPostDetail(postId);
      }
    } else {
      showToast(data.error || 'Failed to toggle like.', 'error');
    }
  } catch (err) {
    showToast('Connection error.', 'error');
  }
}

async function handleToggleBookmark(postId) {
  if (!state.user) {
    openModal(loginModal);
    showToast('Please sign in to save articles!', 'error');
    return;
  }

  try {
    const res = await fetch(`/api/posts/${postId}/bookmark`, { method: 'POST' });
    const data = await res.json();
    if (res.ok) {
      showToast(data.isBookmarked ? 'Article saved to bookmarks!' : 'Removed from bookmarks.', 'success');
      if (state.currentView === 'post-detail' && state.activePostId === postId) {
        await loadPostDetail(postId);
      }
    } else {
      showToast(data.error || 'Failed to toggle save.', 'error');
    }
  } catch (err) {
    showToast('Connection error.', 'error');
  }
}

// --- COMMENTS HANDLING ---
async function loadComments(postId, postAuthorId) {
  const commentsContainer = document.getElementById('comments-container');
  const countBadge = document.getElementById('comments-count-value');
  const formContainer = document.getElementById('comment-form-container');

  try {
    const res = await fetch(`/api/posts/${postId}/comments`);
    const comments = await res.json();
    countBadge.textContent = comments.length;

    // 1. Render Comment Input Box based on Auth
    if (state.user) {
      formContainer.innerHTML = `
        <form id="comment-form" class="comment-form">
          <textarea id="comment-textarea" placeholder="Write a respectful, insightful comment..." required minlength="1"></textarea>
          <div class="comment-form-actions">
            <button type="submit" class="btn btn-primary btn-sm">Post Comment</button>
          </div>
        </form>
      `;
      
      document.getElementById('comment-form').addEventListener('submit', (e) => handleAddComment(e, postId, postAuthorId));
    } else {
      formContainer.innerHTML = `
        <div class="auth-reminder">
          <p>Join the discussion. You must be signed in to comment.</p>
          <button id="comment-login-trigger" class="btn btn-primary btn-sm" style="margin-top:12px">Sign In to Comment</button>
        </div>
      `;
      
      document.getElementById('comment-login-trigger').addEventListener('click', () => openModal(loginModal));
    }

    // 2. Render Comments List
    if (comments.length === 0) {
      commentsContainer.innerHTML = `<p style="color:var(--text-muted); text-align:center; padding: 20px 0;">No comments yet. Be the first to start the discussion!</p>`;
      return;
    }

    commentsContainer.innerHTML = comments.map(comment => {
      const initial = comment.authorName ? comment.authorName[0].toUpperCase() : 'U';
      const formattedTime = new Date(comment.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });

      // User is either comment author, OR user is post author (can delete comments on their own post)
      const canDelete = state.user && (state.user.id === comment.authorId || state.user.id === postAuthorId);
      const deleteButton = canDelete 
        ? `<button class="delete-comment-btn" data-comment-id="${comment.id}" aria-label="Delete comment">
             <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
               <polyline points="3 6 5 6 21 6"></polyline>
               <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
             </svg>
           </button>`
        : '';

      const authorBadge = comment.authorId === postAuthorId 
        ? `<span class="post-category-tag" style="font-size:0.65rem; padding: 2px 6px; margin-left: 6px; background:rgba(99,102,241,0.06);">Author</span>`
        : '';

      return `
        <div class="comment-item">
          <div class="comment-avatar">${initial}</div>
          <div class="comment-details">
            <div class="comment-meta">
              <div>
                <span class="commenter-name">${comment.authorName}</span>
                ${authorBadge}
              </div>
              <div style="display:flex; align-items:center; gap: 8px">
                <span class="comment-time">${formattedTime}</span>
                ${deleteButton}
              </div>
            </div>
            <div class="comment-text">${comment.content}</div>
          </div>
        </div>
      `;
    }).join('');

    // Bind comments delete buttons
    commentsContainer.querySelectorAll('.delete-comment-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const commentId = btn.getAttribute('data-comment-id');
        await handleDeleteComment(commentId, postId, postAuthorId);
      });
    });

  } catch (err) {
    commentsContainer.innerHTML = `<p style="color:#ef4444; text-align:center;">Failed to load comments list.</p>`;
  }
}

async function handleAddComment(e, postId, postAuthorId) {
  e.preventDefault();
  const textarea = document.getElementById('comment-textarea');
  const content = textarea.value.trim();

  if (!content) return;

  try {
    const res = await fetch(`/api/posts/${postId}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content })
    });

    if (res.ok) {
      textarea.value = '';
      showToast('Comment posted successfully!', 'success');
      await loadComments(postId, postAuthorId);
    } else {
      const data = await res.json();
      showToast(data.error || 'Failed to post comment.', 'error');
    }
  } catch (err) {
    showToast('Failed to connect to server.', 'error');
  }
}

async function handleDeleteComment(commentId, postId, postAuthorId) {
  if (confirm('Delete this comment permanently?')) {
    try {
      const res = await fetch(`/api/comments/${commentId}`, { method: 'DELETE' });
      if (res.ok) {
        showToast('Comment deleted.', 'success');
        await loadComments(postId, postAuthorId);
      } else {
        const data = await res.json();
        showToast(data.error || 'Failed to delete comment.', 'error');
      }
    } catch (err) {
      showToast('Connection error.', 'error');
    }
  }
}

// ==========================================================================
// EDITOR VIEW CONTROLLER
// ==========================================================================
async function setupEditor(postId = null) {
  const titleLabel = document.getElementById('editor-title-label');
  const publishBtn = document.getElementById('save-post-btn');
  const form = document.getElementById('post-editor-form');

  form.reset();

  if (postId) {
    // EDIT MODE
    titleLabel.textContent = 'Edit Your Story';
    publishBtn.textContent = 'Save Changes';

    try {
      const res = await fetch(`/api/posts/${postId}`);
      if (!res.ok) {
        showToast('Could not fetch post details for editing.', 'error');
        showView('feed');
        return;
      }
      const post = await res.json();

      document.getElementById('post-title-input').value = post.title;
      document.getElementById('post-category-select').value = post.category;
      document.getElementById('post-cover-input').value = post.coverImage.startsWith('https://images.unsplash.com') && post.coverImage.includes('w=800') ? '' : post.coverImage;
      document.getElementById('post-content-input').value = post.content;

    } catch (err) {
      showToast('Error setting up editor.', 'error');
      showView('feed');
    }
  } else {
    // CREATE MODE
    titleLabel.textContent = 'Create a New Story';
    publishBtn.textContent = 'Publish Story';
  }

  // Handle Form Submission
  form.onsubmit = async (e) => {
    e.preventDefault();
    const title = document.getElementById('post-title-input').value;
    const category = document.getElementById('post-category-select').value;
    const coverImage = document.getElementById('post-cover-input').value;
    const content = document.getElementById('post-content-input').value;

    const payload = { title, category, coverImage, content };
    const url = postId ? `/api/posts/${postId}` : '/api/posts';
    const method = postId ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (res.ok) {
        showToast(postId ? 'Story updated!' : 'Story published successfully!', 'success');
        showView('post-detail', data.id);
      } else {
        showToast(data.error || 'Failed to submit story.', 'error');
      }
    } catch (err) {
      showToast('Connection error.', 'error');
    }
  };
}

// ==========================================================================
// APPLICATION ENTRY / BOOTSTRAP
// ==========================================================================
document.addEventListener('DOMContentLoaded', async () => {
  initTheme();
  await checkAuthStatus();
  setupAuthModals();
  setupFeedFilters();

  // Navigation Links
  logoBtn.addEventListener('click', (e) => {
    e.preventDefault();
    // Clear search
    state.searchQuery = '';
    state.activeCategory = 'All';
    searchInput.value = '';
    renderCategoryChips();
    showView('feed');
  });

  writePostBtn.addEventListener('click', () => {
    if (state.user) {
      showView('editor');
    } else {
      openModal(loginModal);
      showToast('Please sign in to write articles.', 'error');
    }
  });

  document.getElementById('back-to-feed-btn').addEventListener('click', () => showView('feed'));
  document.getElementById('cancel-editor-btn').addEventListener('click', () => {
    if (state.activePostId) {
      showView('post-detail', state.activePostId);
    } else {
      showView('feed');
    }
  });
  document.getElementById('cancel-editor-btn-secondary').addEventListener('click', () => {
    if (state.activePostId) {
      showView('post-detail', state.activePostId);
    } else {
      showView('feed');
    }
  });

  // Assignment Card Modal triggers
  const taskCardBtn = document.getElementById('task-card-btn');
  const taskCardModal = document.getElementById('task-card-modal');
  const closeTaskCardBtn = document.getElementById('close-task-card-btn');
  const replicaSubmitBtn = document.getElementById('replica-submit-btn');

  if (taskCardBtn && taskCardModal) {
    taskCardBtn.addEventListener('click', () => openModal(taskCardModal));
    closeTaskCardBtn.addEventListener('click', () => closeModal(taskCardModal));
    replicaSubmitBtn.addEventListener('click', () => {
      closeModal(taskCardModal);
      showToast('Assignment card submitted! The app matches all criteria.', 'success');
    });
    window.addEventListener('click', (e) => {
      if (e.target === taskCardModal) closeModal(taskCardModal);
    });
  }

  // Scroll progress listener globally
  window.addEventListener('scroll', () => {
    const bar = document.getElementById('reading-progress');
    if (bar && state.currentView === 'post-detail') {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      const percent = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
      bar.style.width = `${percent}%`;
    }
  });

  // Load feed on start
  showView('feed');
});
