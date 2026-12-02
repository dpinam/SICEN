/**
 * Plantilla común de las páginas internas: barra de navegación según los
 * permisos del rol, menú de usuario (perfil, tema, alto contraste, cerrar
 * sesión), contador de notificaciones, pie de página y contenedor de avisos.
 *
 * Uso en cada página:
 *   Layout.init({ permission: 'forms:manage' }).then((user) => { ... });
 */
const NAV_ITEMS = [
  { href: 'dashboard.html', label: 'Inicio', icon: 'bi-house-door' },
  { href: 'mi-censo.html', label: 'Mi censo', icon: 'bi-pencil-square', perm: 'forms:fill' },
  { href: 'validacion.html', label: 'Validación', icon: 'bi-clipboard-check', perm: 'submissions:validate' },
  { href: 'censos.html', label: 'Censos', icon: 'bi-calendar2-range', perm: ['census:manage', 'census:view'] },
  { href: 'formularios.html', label: 'Formularios', icon: 'bi-ui-checks', perm: 'forms:manage' },
  { href: 'centros.html', label: 'Centros', icon: 'bi-building', perm: 'centers:manage' },
  { href: 'usuarios.html', label: 'Usuarios', icon: 'bi-people', perm: 'users:manage' },
  { href: 'reportes.html', label: 'Reportes', icon: 'bi-bar-chart-line', perm: 'reports:view' },
  { href: 'auditoria.html', label: 'Auditoría', icon: 'bi-clock-history', perm: 'audit:view' },
];

const Layout = {
  user: null,

  async init({ permission } = {}) {
    if (!Session.requireAuth()) return new Promise(() => {});
    this.renderShell();

    try {
      this.user = await Api.get('/users/me');
      Session.setUser(this.user);
    } catch (err) {
      UI.toast(err.message, 'danger');
      throw err;
    }

    if (!Session.hasPermission(this.user, permission)) {
      window.location.replace('dashboard.html?sinacceso=1');
      return new Promise(() => {});
    }

    this.renderNav();
    this.refreshUnread();
    setInterval(() => this.refreshUnread(), 60000);
    window.addEventListener('focus', () => this.refreshUnread());
    document.body.classList.remove('d-none');
    return this.user;
  },

  renderShell() {
    const header = document.getElementById('app-header');
    const footer = document.getElementById('app-footer');
    const current = window.location.pathname.split('/').pop() || 'dashboard.html';

    header.innerHTML = `
      <a class="skip-link" href="#contenido">Saltar al contenido</a>
      <nav class="navbar navbar-expand-xl app-navbar" data-bs-theme="dark" aria-label="Navegación principal">
        <div class="container-xxl">
          <a class="navbar-brand d-flex align-items-center gap-2" href="dashboard.html">
            <img src="img/icon-mep-gold.png" alt="Ministerio de Educación Pública" />
            <span class="d-flex flex-column">
              <span class="brand-title">SICEN</span>
              <span class="brand-sub">MEP · Gobierno de Costa Rica</span>
            </span>
          </a>
          <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#nav-main" aria-controls="nav-main" aria-expanded="false" aria-label="Mostrar u ocultar el menú">
            <span class="navbar-toggler-icon"></span>
          </button>
          <div class="collapse navbar-collapse" id="nav-main">
            <ul class="navbar-nav me-auto gap-xl-1 my-2 my-xl-0" id="nav-links"></ul>
            <div class="d-flex align-items-center gap-2">
              <a class="btn btn-link text-white position-relative ${current === 'notificaciones.html' ? 'active' : ''}" href="notificaciones.html" aria-label="Notificaciones">
                <i class="bi bi-bell fs-5" aria-hidden="true"></i>
                <span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger d-none" id="nav-unread">
                  <span id="nav-unread-count">0</span><span class="visually-hidden"> sin leer</span>
                </span>
              </a>
              <div class="dropdown">
                <button class="btn btn-outline-light d-flex align-items-center gap-2 rounded-pill ps-1 pe-3" type="button" data-bs-toggle="dropdown" aria-expanded="false" id="user-menu-btn">
                  <span class="avatar" id="nav-avatar" aria-hidden="true">·</span>
                  <span class="text-start lh-sm">
                    <span class="d-block small fw-semibold" id="nav-username">Cargando...</span>
                    <span class="d-block badge text-bg-warning" id="nav-role"></span>
                  </span>
                </button>
                <ul class="dropdown-menu dropdown-menu-end shadow">
                  <li><button class="dropdown-item" type="button" id="open-profile"><i class="bi bi-person-badge me-2" aria-hidden="true"></i>Mi perfil</button></li>
                  <li><hr class="dropdown-divider" /></li>
                  <li><h3 class="dropdown-header">Apariencia</h3></li>
                  <li><button class="dropdown-item" type="button" data-theme-choice="light"><i class="bi bi-sun me-2" aria-hidden="true"></i>Modo claro</button></li>
                  <li><button class="dropdown-item" type="button" data-theme-choice="dark"><i class="bi bi-moon-stars me-2" aria-hidden="true"></i>Modo oscuro</button></li>
                  <li><button class="dropdown-item" type="button" data-theme-choice="auto"><i class="bi bi-circle-half me-2" aria-hidden="true"></i>Según el sistema</button></li>
                  <li><button class="dropdown-item" type="button" id="toggle-contrast"><i class="bi bi-eye me-2" aria-hidden="true"></i><span id="contrast-label">Alto contraste</span></button></li>
                  <li><hr class="dropdown-divider" /></li>
                  <li><button class="dropdown-item text-danger" type="button" id="logout-btn"><i class="bi bi-box-arrow-right me-2" aria-hidden="true"></i>Cerrar sesión</button></li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </nav>`;

    footer.className = 'app-footer mt-5 py-3';
    footer.innerHTML = `
      <div class="container-xxl d-flex flex-column flex-md-row justify-content-between gap-2 small">
        <span>SICEN · Sistema de Gestión de Censos Escolares — Dirección de Administración Educativa (DAE)</span>
        <span>Ministerio de Educación Pública · Costa Rica</span>
      </div>`;

    if (!document.getElementById('toast-container')) {
      const tc = document.createElement('div');
      tc.id = 'toast-container';
      tc.className = 'toast-container position-fixed bottom-0 end-0 p-3';
      document.body.appendChild(tc);
    }

    document.getElementById('logout-btn').addEventListener('click', () => {
      Session.clear();
      window.location.replace('index.html');
    });
    document.getElementById('open-profile').addEventListener('click', () => this.showProfile());
    document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
      btn.addEventListener('click', () => Theme.set(btn.dataset.themeChoice));
    });
    document.getElementById('toggle-contrast').addEventListener('click', () => Theme.toggleContrast());
    Theme.syncMenu();
  },

  renderNav() {
    const user = this.user;
    const current = window.location.pathname.split('/').pop() || 'dashboard.html';
    const links = NAV_ITEMS.filter((i) => Session.hasPermission(user, i.perm));
    document.getElementById('nav-links').innerHTML = links.map((i) => `
      <li class="nav-item">
        <a class="nav-link px-3 ${current === i.href ? 'active' : ''}" href="${i.href}" ${current === i.href ? 'aria-current="page"' : ''}>
          <i class="bi ${i.icon} me-1" aria-hidden="true"></i>${i.label}
        </a>
      </li>`).join('');

    document.getElementById('nav-avatar').textContent = UI.initials(user.fullName || user.username);
    document.getElementById('nav-username').textContent = user.fullName || user.username;
    document.getElementById('nav-role').textContent = user.role;
  },

  async refreshUnread() {
    try {
      const data = await Api.get('/notifications');
      const badge = document.getElementById('nav-unread');
      document.getElementById('nav-unread-count').textContent = data.unread;
      badge.classList.toggle('d-none', data.unread === 0);
      document.dispatchEvent(new CustomEvent('sicen:notifications', { detail: data }));
    } catch (err) {
      /* el contador es informativo: un fallo no interrumpe la página */
    }
  },

  /** Panel con los datos del usuario autenticado (perfil propio). */
  showProfile() {
    const u = this.user;
    UserPanel.show({
      username: u.username,
      fullName: u.fullName,
      email: u.email,
      role: u.role,
      status: u.status,
      createdAt: u.createdAt,
      extra: u.center ? `${u.center.name} (${u.center.code})` : null,
      extraLabel: 'Centro educativo',
      title: 'Mi perfil',
    });
  },
};

/** Ventana modal reutilizable con el detalle de un usuario. */
const UserPanel = {
  show({ title = 'Detalle de usuario', username, fullName, email, role, status, createdAt, extra, extraLabel }) {
    let modalEl = document.getElementById('user-panel');
    if (!modalEl) {
      modalEl = document.createElement('div');
      modalEl.className = 'modal fade';
      modalEl.id = 'user-panel';
      modalEl.tabIndex = -1;
      modalEl.setAttribute('aria-labelledby', 'user-panel-title');
      modalEl.setAttribute('aria-hidden', 'true');
      document.body.appendChild(modalEl);
    }
    modalEl.innerHTML = `
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h2 class="modal-title fs-5" id="user-panel-title">${UI.escape(title)}</h2>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar"></button>
          </div>
          <div class="modal-body">
            <div class="d-flex align-items-center gap-3 mb-3">
              <span class="avatar avatar-lg" aria-hidden="true">${UI.escape(UI.initials(fullName || username))}</span>
              <div>
                <p class="fw-bold mb-1">${UI.escape(fullName || username)}</p>
                <span class="badge text-bg-primary">${UI.escape(role)}</span>
              </div>
            </div>
            <dl class="row mb-0">
              <dt class="col-5 text-body-secondary fw-semibold">Usuario</dt><dd class="col-7">${UI.escape(username)}</dd>
              <dt class="col-5 text-body-secondary fw-semibold">Correo</dt><dd class="col-7 text-break">${UI.escape(email)}</dd>
              <dt class="col-5 text-body-secondary fw-semibold">Estado</dt><dd class="col-7">${UI.badge(status)}</dd>
              <dt class="col-5 text-body-secondary fw-semibold">Fecha de alta</dt><dd class="col-7">${UI.formatDate(createdAt)}</dd>
              ${extra ? `<dt class="col-5 text-body-secondary fw-semibold">${UI.escape(extraLabel)}</dt><dd class="col-7">${UI.escape(extra)}</dd>` : ''}
            </dl>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Cerrar</button>
          </div>
        </div>
      </div>`;
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  },
};

/** Preferencias de apariencia: claro / oscuro / automático y alto contraste. */
const Theme = {
  set(theme) {
    try {
      localStorage.setItem('sicen_theme', theme);
    } catch (e) { /* sin almacenamiento */ }
    this.apply();
  },

  toggleContrast() {
    const high = document.documentElement.getAttribute('data-contrast') === 'high';
    try {
      localStorage.setItem('sicen_contrast', high ? 'off' : 'high');
    } catch (e) { /* sin almacenamiento */ }
    this.apply();
  },

  apply() {
    const root = document.documentElement;
    let theme = 'auto';
    let contrast = 'normal';
    try {
      theme = localStorage.getItem('sicen_theme') || 'auto';
      contrast = localStorage.getItem('sicen_contrast') || 'normal';
    } catch (e) { /* sin almacenamiento */ }
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const prefersMore = window.matchMedia('(prefers-contrast: more)').matches;
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-bs-theme', theme === 'auto' ? (prefersDark ? 'dark' : 'light') : theme);
    root.setAttribute('data-contrast', contrast === 'high' || (contrast === 'normal' && prefersMore && theme === 'auto') ? 'high' : 'normal');
    this.syncMenu();
  },

  syncMenu() {
    const root = document.documentElement;
    const theme = root.getAttribute('data-theme');
    document.querySelectorAll('[data-theme-choice]').forEach((b) => {
      const active = b.dataset.themeChoice === theme;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    const label = document.getElementById('contrast-label');
    if (label) label.textContent = root.getAttribute('data-contrast') === 'high' ? 'Desactivar alto contraste' : 'Alto contraste';
  },
};

window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => Theme.apply());
