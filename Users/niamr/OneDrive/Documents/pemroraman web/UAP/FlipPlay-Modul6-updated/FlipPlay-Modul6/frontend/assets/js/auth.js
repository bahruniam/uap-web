function getCurrentUser() {
  try { return JSON.parse(localStorage.getItem('user') || 'null'); }
  catch { return null; }
}
function saveSession(token, user) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
  localStorage.setItem('userRole', user?.role || 'user');
}
function clearSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  localStorage.removeItem('userRole');
}
function showMessage(element, message, type = 'error') {
  if (!element) return;
  element.textContent = message;
  element.className = `form-message ${type}`;
}
function showFieldErrors(form, errors) {
  Object.entries(errors || {}).forEach(([field, messages]) => {
    const input = form.elements.namedItem(field);
    if (!input) return;
    input.classList.add('invalid');
    let hint = input.parentElement.querySelector('.field-error');
    if (!hint) { hint = document.createElement('small'); hint.className = 'field-error'; input.insertAdjacentElement('afterend', hint); }
    hint.textContent = Array.isArray(messages) ? messages[0] : String(messages);
  });
}
function clearFieldErrors(form) {
  form.querySelectorAll('.invalid').forEach((el) => el.classList.remove('invalid'));
  form.querySelectorAll('.field-error').forEach((el) => el.remove());
}
function updateNavigation() {
  const user = getCurrentUser();
  const loginLink = document.querySelector('#loginLink');
  const logoutBtn = document.querySelector('#logoutBtn');
  const creatorNav = document.querySelector('#creatorNav');
  const userLabel = document.querySelector('#userLabel');
  if (userLabel) userLabel.textContent = user ? `${user.name} · ${user.role}` : '';
  if (loginLink) loginLink.classList.toggle('hidden', !!user);
  if (logoutBtn) logoutBtn.classList.toggle('hidden', !user);
  if (creatorNav) creatorNav.classList.toggle('hidden', !user || user.role !== 'creator');
}
function setupMobileMenu() {
  const toggle = document.querySelector('#menuToggle');
  const nav = document.querySelector('#mainNav');
  if (!toggle || !nav) return;
  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!expanded));
    toggle.setAttribute('aria-label', expanded ? 'Buka menu' : 'Tutup menu');
    nav.classList.toggle('is-open', !expanded);
    document.body.classList.toggle('menu-open', !expanded);
  });
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Buka menu');
    nav.classList.remove('is-open');
    document.body.classList.remove('menu-open');
  }));
}
async function logoutUser() {
  try {
    if (localStorage.getItem('token')) await apiFetch('/auth/logout', { method: 'POST' });
  } catch (error) { console.warn('Logout API:', error.message); }
  finally { clearSession(); window.location.href = 'index.html'; }
}
document.addEventListener('DOMContentLoaded', () => {
  updateNavigation();
  setupMobileMenu();
  document.querySelector('#logoutBtn')?.addEventListener('click', logoutUser);
});
