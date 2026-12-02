/**
 * Inicio de sesión (RF-001). Valida en el cliente, evita envíos duplicados
 * y muestra los errores del servidor dentro del formulario (sin alert()).
 */
(function () {
  if (Session.isAuthenticated()) {
    window.location.replace('dashboard.html');
    return;
  }

  const form = document.getElementById('login-form');
  const email = document.getElementById('email');
  const password = document.getElementById('password');
  const submitBtn = document.getElementById('submit-btn');
  const message = document.getElementById('form-message');

  const params = new URLSearchParams(window.location.search);
  if (params.get('expirada') === '1') {
    UI.showError(document.getElementById('session-message'), 'Su sesión expiró o la cuenta fue desactivada. Inicie sesión nuevamente.');
  }

  document.getElementById('toggle-password').addEventListener('click', (e) => {
    const btn = e.currentTarget;
    const show = password.type === 'password';
    password.type = show ? 'text' : 'password';
    btn.setAttribute('aria-pressed', String(show));
    btn.setAttribute('aria-label', show ? 'Ocultar contraseña' : 'Mostrar contraseña');
    btn.querySelector('i').className = `bi ${show ? 'bi-eye-slash' : 'bi-eye'}`;
  });

  document.querySelectorAll('#demo-accounts [data-email]').forEach((btn) => {
    btn.addEventListener('click', () => {
      email.value = btn.dataset.email;
      password.focus();
    });
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    UI.showError(message, '');
    if (!UI.validateForm(form)) return;
    if (submitBtn.dataset.loading === '1') return;

    UI.setLoading(submitBtn, true, 'Verificando...');
    try {
      const data = await Api.post('/auth/login', { email: email.value.trim(), password: password.value });
      Session.setSession(data.token, data.user);
      window.location.replace('dashboard.html');
    } catch (err) {
      UI.showError(message, err.message);
      password.value = '';
      password.focus();
      UI.setLoading(submitBtn, false);
    }
  });
})();
