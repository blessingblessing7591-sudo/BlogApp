import { api, escapeHtml, formatDate, mountTopbar, requireAdminOrDeny, setNotice } from '../app.js';

// Redirects non-admin users away immediately.
const session = requireAdminOrDeny({ redirectTo: '/index.html' });
mountTopbar();

const postsEl = document.getElementById('posts');
const emptyEl = document.getElementById('empty');
const noticeEl = document.getElementById('notice');

if (!session) {
  setNotice(noticeEl, { message: 'Access denied: Admins only.', type: 'error' });
}

function render(posts) {
  postsEl.innerHTML = '';
  if (!posts.length) {
    emptyEl.hidden = false;
    return;
  }
  emptyEl.hidden = true;

  for (const p of posts) {
    const card = document.createElement('article');
    card.className = 'card';
    card.innerHTML = `
      <h3>${escapeHtml(p.title)}</h3>
      <div class="meta">
        <span>by <strong>${escapeHtml(p.authorEmail)}</strong></span>
        <span>•</span>
        <span>${escapeHtml(formatDate(p.createdAt))}</span>
        ${p.updatedAt && p.updatedAt !== p.createdAt ? `<span>• updated ${escapeHtml(formatDate(p.updatedAt))}</span>` : ''}
      </div>
      <div class="content">${escapeHtml(p.content)}</div>
      <div class="card-actions">
        <a class="btn" href="/edit.html?id=${encodeURIComponent(p._id)}">Edit</a>
        <button class="btn danger" data-action="delete" data-id="${escapeHtml(p._id)}">Delete</button>
      </div>
    `;
    postsEl.appendChild(card);
  }
}

postsEl?.addEventListener('click', async (e) => {
  const btn = e.target?.closest?.('button[data-action="delete"]');
  if (!btn) return;

  const id = btn.getAttribute('data-id');
  if (!id) return;
  if (!confirm('Delete this post permanently?')) return;

  try {
    await api(`/api/posts/${encodeURIComponent(id)}`, { method: 'DELETE' });
    await load();
  } catch (err) {
    setNotice(noticeEl, { message: err.message, type: 'error' });
  }
});

async function load() {
  if (!session) return;
  setNotice(noticeEl, { message: '' });
  try {
    const data = await api('/api/posts');
    render(data.posts ?? []);
  } catch (err) {
    setNotice(noticeEl, { message: err.message, type: 'error' });
    render([]);
  }
}

load();

