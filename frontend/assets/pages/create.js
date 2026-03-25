import { api, mountTopbar, requireAuthOrRedirect, setNotice } from '../app.js';

requireAuthOrRedirect();
mountTopbar();

const form = document.getElementById('createForm');
const notice = document.getElementById('notice');

form?.addEventListener('submit', async (e) => {
  e.preventDefault();
  setNotice(notice, { message: '' });

  const fd = new FormData(form);
  const title = String(fd.get('title') ?? '').trim();
  const content = String(fd.get('content') ?? '').trim();

  try {
    await api('/api/posts', { method: 'POST', body: { title, content } });
    window.location.href = '/myposts.html';
  } catch (err) {
    setNotice(notice, { message: err.message, type: 'error' });
  }
});

