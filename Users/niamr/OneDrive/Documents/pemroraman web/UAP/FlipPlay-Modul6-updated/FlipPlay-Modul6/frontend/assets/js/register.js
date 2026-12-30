const registerForm = document.querySelector('#registerForm');
const registerMessage = document.querySelector('#formMessage');
registerForm.addEventListener('submit', async (event) => {
  event.preventDefault(); clearFieldErrors(registerForm); registerMessage.classList.add('hidden');
  const values = Object.fromEntries(new FormData(registerForm));
  if (values.password !== values.password_confirmation) { showMessage(registerMessage, 'Konfirmasi password tidak sama.'); return; }
  const button = registerForm.querySelector('button[type="submit"]'); button.disabled = true; button.textContent = 'Mendaftarkan...';
  try {
    await apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(values) });
    showMessage(registerMessage, 'Registrasi berhasil. Silakan masuk menggunakan akun baru.', 'success');
    registerForm.reset();
    setTimeout(() => { window.location.href = 'login.html'; }, 1100);
  } catch (error) {
    showMessage(registerMessage, error.message);
    if (error.errors) showFieldErrors(registerForm, error.errors);
  } finally { button.disabled = false; button.textContent = 'Buat akun'; }
});
