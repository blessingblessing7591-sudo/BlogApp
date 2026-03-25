import { api, getAuth, mountTopbar, setAuth, setNotice } from '../app.js';

mountTopbar();

const existing = getAuth();
if (existing?.token && existing?.user?.role === 'Admin') {
  window.location.href = '/manage.html';
}

const form = document.getElementById('adminForm');
const notice = document.getElementById('notice');

form?.addEventListener('submit', async (e) => {
  e.preventDefault();
  setNotice(notice, { message: '' });

  const fd = new FormData(form);
  const username = String(fd.get('username') ?? '').trim();
  const password = String(fd.get('password') ?? '');

  try {
    const data = await api('/api/auth/admin/login', {
      method: 'POST',
      body: { username, password },
      auth: false
    });
    setAuth({ token: data.token, user: data.user });
    window.location.href = '/manage.html';
  } catch (err) {
    setNotice(notice, { message: err.message, type: 'error' });
  }
});

