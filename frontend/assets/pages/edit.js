import { api, mountTopbar, requireAuthOrRedirect, setNotice } from '../app.js';

requireAuthOrRedirect();
mountTopbar();

const notice = document.getElementById('notice');
const form = document.getElementById('editForm');
const chip = document.getElementById('postIdChip');

const params = new URLSearchParams(window.location.search);
const id = params.get('id');

if (!id) {
  setNotice(notice, { message: 'Missing post id in URL (?id=...)', type: 'error' });
  form?.setAttribute('disabled', 'disabled');
} else if (chip) {
  chip.textContent = `Post: ${id}`;
  chip.hidden = false;
}

async function load() {
  if (!id) return;
  setNotice(notice, { message: '' });
  try {
    const data = await api(`/api/posts/${encodeURIComponent(id)}`);
    const post = data.post;
    form.elements.title.value = post.title;
    form.elements.content.value = post.content;
  } catch (err) {
    setNotice(notice, { message: err.message, type: 'error' });
  }
}

form?.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!id) return;

  setNotice(notice, { message: '' });
  const fd = new FormData(form);
  const title = String(fd.get('title') ?? '').trim();
  const content = String(fd.get('content') ?? '').trim();

  try {
    await api(`/api/posts/${encodeURIComponent(id)}`, { method: 'PUT', body: { title, content } });
    window.location.href = '/myposts.html';
  } catch (err) {
    setNotice(notice, { message: err.message, type: 'error' });
  }
});

load();

