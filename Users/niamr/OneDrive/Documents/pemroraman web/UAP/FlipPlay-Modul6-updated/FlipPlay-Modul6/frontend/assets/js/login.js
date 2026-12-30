const loginForm = document.querySelector('#loginForm');
const loginMessage = document.querySelector('#formMessage');
const sessionMessage = sessionStorage.getItem('sessionMessage');
if (sessionMessage) { showMessage(loginMessage, sessionMessage, 'info'); sessionStorage.removeItem('sessionMessage'); }
loginForm.addEventListener('submit', async (event) => {
  event.preventDefault(); clearFieldErrors(loginForm); loginMessage.classList.add('hidden');
  const button = loginForm.querySelector('button[type="submit"]'); button.disabled = true; button.textContent = 'Memproses...';
  try {
    const data = await apiFetch('/auth/login', { method: 'POST', body: JSON.stringify(Object.fromEntries(new FormData(loginForm))) });
    saveSession(data.token, data.user);
    window.location.href = data.user.role === 'creator' ? 'creator.html' : 'index.html';
  } catch (error) {
    showMessage(loginMessage, error.status === 401 ? 'Email atau password salah.' : error.message);
    if (error.errors) showFieldErrors(loginForm, error.errors);
  } finally { button.disabled = false; button.textContent = 'Masuk'; }
});
