const API_URL = 'http://localhost:5000/api';
let currentUser = null;
let currentToken = null;

// Auth Tab Switching
document.getElementById('login-btn').addEventListener('click', () => {
  document.getElementById('login-form').classList.add('active');
  document.getElementById('register-form').classList.remove('active');
  document.getElementById('login-btn').classList.add('active');
  document.getElementById('register-btn').classList.remove('active');
});

document.getElementById('register-btn').addEventListener('click', () => {
  document.getElementById('register-form').classList.add('active');
  document.getElementById('login-form').classList.remove('active');
  document.getElementById('register-btn').classList.add('active');
  document.getElementById('login-btn').classList.remove('active');
});

// Register
async function register() {
  const username = document.getElementById('register-username').value;
  const email = document.getElementById('register-email').value;
  const password = document.getElementById('register-password').value;
  const team = document.getElementById('register-team').value;

  if (!username || !email || !password) {
    document.getElementById('register-error').textContent = 'All fields required';
    return;
  }

  try {
    const res = await fetch(`${API_URL}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password, team: team || 'default-team' })
    });

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.error || 'Registration failed');
    }

    document.getElementById('register-error').textContent = 'Success! Please login.';
    setTimeout(() => document.getElementById('login-btn').click(), 1500);
  } catch (err) {
    document.getElementById('register-error').textContent = err.message;
  }
}

// Login
async function login() {
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;

  if (!email || !password) {
    document.getElementById('login-error').textContent = 'Email and password required';
    return;
  }

  try {
    const res = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    if (!res.ok) throw new Error('Invalid credentials');

    const data = await res.json();
    currentUser = { id: data.userId, username: data.username, team: data.team };
    currentToken = data.token;

    localStorage.setItem('token', currentToken);
    localStorage.setItem('user', JSON.stringify(currentUser));

    showMainApp();
    loadPosts();
  } catch (err) {
    document.getElementById('login-error').textContent = err.message;
  }
}

// Logout
function logout() {
  currentUser = null;
  currentToken = null;
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  document.getElementById('auth-section').classList.remove('hidden');
  document.getElementById('main-section').classList.add('hidden');
  document.getElementById('posts-feed').innerHTML = '<p class="loading">Loading posts...</p>';
}

// Show Main App
function showMainApp() {
  document.getElementById('auth-section').classList.add('hidden');
  document.getElementById('main-section').classList.remove('hidden');
  document.getElementById('username-display').textContent = `👤 ${currentUser.username}`;
  document.getElementById('team-name').textContent = `Team: ${currentUser.team}`;
}

// Preview Image
function previewImage() {
  const file = document.getElementById('post-image').files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = document.getElementById('image-preview');
      img.src = e.target.result;
      img.classList.remove('hidden');
    };
    reader.readAsDataURL(file);
  }
}

// Create Post
async function createPost() {
  const title = document.getElementById('post-title').value;
  const description = document.getElementById('post-description').value;
  const imageFile = document.getElementById('post-image').files[0];

  if (!title) {
    document.getElementById('post-error').textContent = 'Title is required';
    return;
  }

  const formData = new FormData();
  formData.append('title', title);
  formData.append('description', description);
  if (imageFile) formData.append('image', imageFile);

  try {
    const res = await fetch(`${API_URL}/posts`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${currentToken}` },
      body: formData
    });

    if (!res.ok) throw new Error('Failed to create post');

    document.getElementById('post-title').value = '';
    document.getElementById('post-description').value = '';
    document.getElementById('post-image').value = '';
    document.getElementById('image-preview').classList.add('hidden');
    document.getElementById('post-error').textContent = '';
    loadPosts();
  } catch (err) {
    document.getElementById('post-error').textContent = err.message;
  }
}

// Load Posts
async function loadPosts() {
  try {
    const res = await fetch(`${API_URL}/posts`, {
      headers: { 'Authorization': `Bearer ${currentToken}` }
    });

    if (!res.ok) throw new Error('Failed to load posts');

    const posts = await res.json();
    const feed = document.getElementById('posts-feed');
    feed.innerHTML = '';

    if (posts.length === 0) {
      feed.innerHTML = '<p class="loading">No posts yet. Be the first to share!</p>';
      return;
    }

    posts.forEach(post => {
      const postEl = createPostElement(post);
      feed.appendChild(postEl);
    });
  } catch (err) {
    document.getElementById('posts-feed').innerHTML = `<p class="error">${err.message}</p>`;
  }
}

// Create Post Element
function createPostElement(post) {
  const postDiv = document.createElement('div');
  postDiv.className = 'post';

  const date = new Date(post.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  postDiv.innerHTML = `
    <div class="post-header">
      <div class="post-author">
        <span class="post-author-name">👤 ${post.authorName}</span>
        <span class="post-time">${date}</span>
      </div>
      ${post.author._id === currentUser.id ? `
        <div class="post-actions">
          <button class="delete-btn" onclick="deletePost('${post._id}')">Delete</button>
        </div>
      ` : ''}
    </div>
    <h3 class="post-title">${escapeHtml(post.title)}</h3>
    ${post.description ? `<p class="post-description">${escapeHtml(post.description)}</p>` : ''}
    ${post.imageUrl ? `<img src="${post.imageUrl}" alt="Post image" class="post-image">` : ''}
    <div class="comments-section">
      <h4>Comments (${post.comments.length})</h4>
      ${post.comments.map(comment => `
        <div class="comment">
          <span class="comment-author">👤 ${comment.author.username}</span>
          <span class="comment-time">${new Date(comment.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
          <p class="comment-text">${escapeHtml(comment.text)}</p>
        </div>
      `).join('')}
      <div class="add-comment">
        <input type="text" class="comment-input" placeholder="Add a comment..." onkeypress="handleCommentKeypress(event, '${post._id}')">
        <button onclick="addComment('${post._id}')">Post</button>
      </div>
    </div>
  `;

  return postDiv;
}

// Add Comment
async function addComment(postId) {
  const input = document.querySelector(`input[placeholder="Add a comment..."]`);
  const text = input.value;

  if (!text.trim()) return;

  try {
    const res = await fetch(`${API_URL}/posts/${postId}/comments`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${currentToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ text })
    });

    if (!res.ok) throw new Error('Failed to add comment');

    input.value = '';
    loadPosts();
  } catch (err) {
    alert(err.message);
  }
}

// Handle Comment Enter Key
function handleCommentKeypress(event, postId) {
  if (event.key === 'Enter') {
    addComment(postId);
  }
}

// Delete Post
async function deletePost(postId) {
  if (!confirm('Delete this post?')) return;

  try {
    const res = await fetch(`${API_URL}/posts/${postId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${currentToken}` }
    });

    if (!res.ok) throw new Error('Failed to delete post');
    loadPosts();
  } catch (err) {
    alert(err.message);
  }
}

// Escape HTML
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Auto-login if token exists
window.addEventListener('load', () => {
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');
  if (token && user) {
    currentToken = token;
    currentUser = JSON.parse(user);
    showMainApp();
    loadPosts();
  }
});
