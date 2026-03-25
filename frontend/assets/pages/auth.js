import { api, getAuth, mountTopbar, setAuth, setNotice } from '../app.js';

mountTopbar();

const existing = getAuth();
if (existing?.token) {
  window.location.href = '/index.html';
}

const form = document.getElementById('authForm');
const notice = document.getElementById('notice');

form?.addEventListener('submit', async (e) => {
  e.preventDefault();
  setNotice(notice, { message: '' });

  const mode = form.dataset.mode;
  const fd = new FormData(form);
  const email = String(fd.get('email') ?? '').trim();
  const password = String(fd.get('password') ?? '');

  try {
    const data = await api(`/api/auth/${mode}`, {
      method: 'POST',
      body: { email, password },
      auth: false
    });

    setAuth({ token: data.token, user: data.user });
    window.location.href = '/index.html';
  } catch (err) {
    setNotice(notice, { message: err.message, type: 'error' });
  }
});

