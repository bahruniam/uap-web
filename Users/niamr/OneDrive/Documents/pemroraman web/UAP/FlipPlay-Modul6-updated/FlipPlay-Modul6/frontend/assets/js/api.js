async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  const headers = new Headers(options.headers || {});
  const isFormData = options.body instanceof FormData;
  if (!isFormData && options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  headers.set('Accept', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, { ...options, headers });
  } catch (error) {
    const networkError = new Error('Tidak dapat terhubung ke server. Pastikan Laravel berjalan dan CORS sudah dikonfigurasi.');
    networkError.status = 0;
    throw networkError;
  }

  if (response.status === 401 && !endpoint.startsWith('/auth/login') && !endpoint.startsWith('/auth/register')) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    sessionStorage.setItem('sessionMessage', 'Sesi berakhir atau token tidak valid. Silakan masuk kembali.');
    window.location.href = 'login.html';
    throw new Error('Sesi berakhir.');
  }

  const payload = response.status === 204 ? null : await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.message || `Permintaan gagal (${response.status}).`);
    error.status = response.status;
    error.errors = payload.errors || {};
    error.payload = payload;
    throw error;
  }
  return payload;
}


// Pantau token agar penghapusan token dari DevTools/tab lain mengakhiri sesi UI.
(function watchSessionToken() {
  let hadToken = Boolean(localStorage.getItem('token'));
  let redirecting = false;
  function checkToken() {
    const currentToken = localStorage.getItem('token');
    if (currentToken) { hadToken = true; redirecting = false; return; }
    if (hadToken && !redirecting) {
      redirecting = true;
      localStorage.removeItem('user');
      localStorage.removeItem('userRole');
      sessionStorage.setItem('sessionMessage', 'Sesi berakhir karena token tidak tersedia. Silakan login kembali.');
      if (!window.location.pathname.endsWith('/login.html')) window.location.replace('login.html');
    }
  }
  window.setInterval(checkToken, 400);
  window.addEventListener('storage', (event) => { if (event.key === 'token') checkToken(); });
})();
