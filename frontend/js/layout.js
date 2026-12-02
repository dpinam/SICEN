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
  { href: 'noticias.html', label: 'Noticias', icon: 'bi-newspaper' },
  { href: 'mi-censo.html', label: 'Mi censo', icon: 'bi-pencil-square', perm: 'forms:fill' },
  { href: 'validacion.html', label: 'Validación', icon: 'bi-clipboard-check', perm: 'submissions:validate' },
  { href: 'censos.html', label: 'Censos', icon: 'bi-calendar2-range', perm: ['census:manage', 'census:view'] },
  { href: 'reportes.html', label: 'Reportes', icon: 'bi-bar-chart-line', perm: 'reports:view' },
];

/** Módulos de administración: se agrupan en un menú para no saturar la barra. */
const ADMIN_ITEMS = [
  { href: 'usuarios.html', label: 'Usuarios', icon: 'bi-people', perm: 'users:manage' },
  { href: 'centros.html', label: 'Centros y técnicos', icon: 'bi-building', perm: 'centers:manage' },
  { href: 'formularios.html', label: 'Formularios', icon: 'bi-ui-checks', perm: 'forms:manage' },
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

  current() {
    return window.location.pathname.split('/').pop() || 'dashboard.html';
  },

  renderShell() {
    const header = document.getElementById('app-header');
    const footer = document.getElementById('app-footer');
    const current = this.current();

    header.innerHTML = `
      <a class="skip-link" href="#contenido">Saltar al contenido</a>
      <nav class="navbar navbar-expand-xl app-navbar" data-bs-theme="dark" aria-label="Navegación principal">
        <div class="container-xxl">
          <a class="navbar-brand d-flex align-items-center gap-2 me-xl-4" href="dashboard.html">
            <img src="img/icon-mep-gold.png" alt="Ministerio de Educación Pública" />
            <span class="d-flex flex-column">
              <span class="brand-title">SICEN</span>
              <span class="brand-sub">MEP · Censo Escolar</span>
            </span>
          </a>

          <div class="d-flex align-items-center gap-1 ms-auto order-xl-last">
            <button class="btn nav-icon-btn" type="button" data-theme-toggle aria-pressed="false" aria-label="Cambiar a modo oscuro">
              <i class="bi bi-moon-stars-fill" aria-hidden="true"></i>
            </button>
            <a class="btn nav-icon-btn position-relative ${current === 'notificaciones.html' ? 'active' : ''}" href="notificaciones.html" aria-label="Notificaciones" title="Notificaciones">
              <i class="bi bi-bell-fill" aria-hidden="true"></i>
              <span class="nav-badge d-none" id="nav-unread"><span id="nav-unread-count">0</span><span class="visually-hidden"> sin leer</span></span>
            </a>
            <div class="dropdown">
              <button class="user-chip" type="button" data-bs-toggle="dropdown" data-bs-auto-close="outside" aria-expanded="false" id="user-menu-btn">
                <span class="avatar" id="nav-avatar" aria-hidden="true">·</span>
                <span class="user-chip-text d-none d-md-flex">
                  <span class="user-chip-name" id="nav-username">Cargando...</span>
                  <span class="user-chip-role" id="nav-role"></span>
                </span>
                <i class="bi bi-chevron-down small opacity-75" aria-hidden="true"></i>
                <span class="visually-hidden">Menú de usuario</span>
              </button>
              <div class="dropdown-menu dropdown-menu-end user-menu shadow-lg" aria-labelledby="user-menu-btn">
                <div class="user-menu-head">
                  <span class="avatar avatar-lg" id="menu-avatar" aria-hidden="true">·</span>
                  <div class="min-w-0">
                    <p class="fw-bold mb-0 text-truncate" id="menu-name">—</p>
                    <p class="small text-body-secondary mb-1 text-truncate" id="menu-email">—</p>
                    <span class="role-chip" id="menu-role">—</span>
                  </div>
                </div>
                <p class="user-menu-center small mb-0 d-none" id="menu-center"></p>
                <div class="dropdown-divider"></div>
                <button class="dropdown-item" type="button" id="open-profile"><i class="bi bi-person-badge me-2" aria-hidden="true"></i>Mi perfil</button>
                <a class="dropdown-item" href="notificaciones.html"><i class="bi bi-bell me-2" aria-hidden="true"></i>Mis notificaciones</a>
                <div class="dropdown-item-text">
                  <div class="form-check form-switch mb-0">
                    <input class="form-check-input" type="checkbox" role="switch" id="contrast-switch" data-contrast-toggle />
                    <label class="form-check-label" for="contrast-switch"><i class="bi bi-eye me-1" aria-hidden="true"></i>Alto contraste</label>
                  </div>
                </div>
                <div class="dropdown-divider"></div>
                <button class="dropdown-item text-danger" type="button" id="logout-btn"><i class="bi bi-box-arrow-right me-2" aria-hidden="true"></i>Cerrar sesión</button>
              </div>
            </div>
            <button class="navbar-toggler ms-1" type="button" data-bs-toggle="collapse" data-bs-target="#nav-main" aria-controls="nav-main" aria-expanded="false" aria-label="Mostrar u ocultar el menú">
              <span class="navbar-toggler-icon"></span>
            </button>
          </div>

          <div class="collapse navbar-collapse" id="nav-main">
            <ul class="navbar-nav me-auto gap-xl-1 my-2 my-xl-0" id="nav-links"></ul>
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
    Theme.bind();
  },

  renderNav() {
    const user = this.user;
    const current = this.current();
    const link = (i) => `
      <li class="nav-item">
        <a class="nav-link ${current === i.href ? 'active' : ''}" href="${i.href}" ${current === i.href ? 'aria-current="page"' : ''}>
          <i class="bi ${i.icon} me-1" aria-hidden="true"></i>${i.label}
        </a>
      </li>`;
    const main = NAV_ITEMS.filter((i) => Session.hasPermission(user, i.perm)).map(link).join('');
    const admin = ADMIN_ITEMS.filter((i) => Session.hasPermission(user, i.perm));
    const adminActive = admin.some((i) => i.href === current);
    const adminMenu = admin.length ? `
      <li class="nav-item dropdown">
        <a class="nav-link dropdown-toggle ${adminActive ? 'active' : ''}" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
          <i class="bi bi-gear me-1" aria-hidden="true"></i>Administración
        </a>
        <ul class="dropdown-menu shadow">
          ${admin.map((i) => `<li><a class="dropdown-item ${current === i.href ? 'active' : ''}" href="${i.href}" ${current === i.href ? 'aria-current="page"' : ''}><i class="bi ${i.icon} me-2" aria-hidden="true"></i>${i.label}</a></li>`).join('')}
        </ul>
      </li>` : '';
    document.getElementById('nav-links').innerHTML = main + adminMenu;

    const name = user.fullName || user.username;
    const initials = UI.initials(name);
    document.getElementById('nav-avatar').textContent = initials;
    document.getElementById('menu-avatar').textContent = initials;
    document.getElementById('nav-username').textContent = name;
    document.getElementById('nav-role').textContent = user.role;
    document.getElementById('menu-name').textContent = name;
    document.getElementById('menu-email').textContent = user.email;
    document.getElementById('menu-role').textContent = user.role;
    const center = document.getElementById('menu-center');
    if (user.center) {
      center.innerHTML = `<i class="bi bi-building me-1" aria-hidden="true"></i>${UI.escape(user.center.name)} (${UI.escape(user.center.code)})`;
      center.classList.remove('d-none');
    }
  },

  async refreshUnread() {
    try {
      const data = await Api.get('/notifications');
      const badge = document.getElementById('nav-unread');
      document.getElementById('nav-unread-count').textContent = data.unread > 99 ? '99+' : data.unread;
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
