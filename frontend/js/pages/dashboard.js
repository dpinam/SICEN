/**
 * Panel principal: módulos disponibles según los permisos del rol,
 * censos abiertos y notificaciones recientes.
 */
const MODULES = [
  { href: 'mi-censo.html', title: 'Mi censo', desc: 'Llenar y enviar el formulario censal de su centro.', icon: 'bi-pencil-square', perm: 'forms:fill' },
  { href: 'validacion.html', title: 'Validación de datos', desc: 'Revisar, aceptar o devolver los formularios recibidos.', icon: 'bi-clipboard-check', perm: 'submissions:validate' },
  { href: 'censos.html', title: 'Censos', desc: 'Configurar, abrir, pausar y cerrar los censos escolares.', icon: 'bi-calendar2-range', perm: ['census:manage', 'census:view'] },
  { href: 'formularios.html', title: 'Formularios', desc: 'Diseñar y publicar los formularios censales.', icon: 'bi-ui-checks', perm: 'forms:manage' },
  { href: 'centros.html', title: 'Centros y técnicos', desc: 'Registrar centros educativos y asignar técnicos DAE.', icon: 'bi-building', perm: 'centers:manage' },
  { href: 'usuarios.html', title: 'Usuarios', desc: 'Registrar colaboradores, roles y estado de las cuentas.', icon: 'bi-people', perm: 'users:manage' },
  { href: 'reportes.html', title: 'Reportes', desc: 'Consolidados por región y descarga para Excel o PDF.', icon: 'bi-bar-chart-line', perm: 'reports:view' },
  { href: 'noticias.html', title: 'Noticias', desc: 'Avisos, circulares y capacitaciones del censo escolar.', icon: 'bi-newspaper' },
  { href: 'auditoria.html', title: 'Auditoría', desc: 'Historial de operaciones realizadas en el sistema.', icon: 'bi-clock-history', perm: 'audit:view' },
];

Layout.init().then(async (user) => {
  if (new URLSearchParams(window.location.search).get('sinacceso') === '1') {
    UI.toast('Su rol no tiene acceso a ese módulo.', 'warning');
    window.history.replaceState(null, '', 'dashboard.html');
  }

  document.getElementById('page-title').textContent = `Bienvenido(a), ${user.fullName || user.username}`;
  document.getElementById('role-label').textContent = user.role;

  const grid = document.getElementById('module-grid');
  const sorted = [...MODULES].sort((a, b) => Number(Session.hasPermission(user, b.perm)) - Number(Session.hasPermission(user, a.perm)));
  grid.innerHTML = sorted.map((m) => {
    const ok = Session.hasPermission(user, m.perm);
    return `
      <div class="col">
        <article class="card h-100 shadow-sm module-card ${ok ? 'is-available' : 'is-locked'}">
          <div class="module-thumb d-flex align-items-center justify-content-center">
            <i class="bi ${m.icon} module-icon" aria-hidden="true"></i>
          </div>
          <div class="card-body d-flex flex-column">
            <h3 class="h6 card-title">${UI.escape(m.title)}</h3>
            <p class="card-text small text-body-secondary flex-grow-1">${UI.escape(m.desc)}</p>
            ${ok
    ? `<a class="btn btn-primary btn-sm stretched-link" href="${m.href}">Abrir módulo</a>`
    : '<span class="btn btn-outline-secondary btn-sm disabled" aria-disabled="true"><i class="bi bi-lock me-1" aria-hidden="true"></i>Sin acceso</span>'}
          </div>
        </article>
      </div>`;
  }).join('');

  const list = document.getElementById('open-censuses');
  try {
    const censuses = (await Api.get('/censuses')).filter((c) => c.status === 'OPEN');
    if (!censuses.length) {
      list.innerHTML = '<li class="list-group-item px-0 text-body-secondary">No hay censos abiertos en este momento.</li>';
    } else {
      const canSeeProgress = Session.hasPermission(user, ['census:manage', 'census:view', 'reports:view']);
      list.innerHTML = censuses.map((c) => {
        const done = c.progress.submitted;
        const pct = c.progress.centers ? Math.round((done / c.progress.centers) * 100) : 0;
        return `
          <li class="list-group-item px-0">
            <div class="d-flex justify-content-between gap-2">
              <span class="fw-semibold">${UI.escape(c.name)}</span>${UI.badge(c.status)}
            </div>
            <div class="small text-body-secondary">Cierra el ${UI.formatDate(c.endDate)}</div>
            ${canSeeProgress ? `
            <div class="progress mt-2" role="progressbar" aria-label="Avance de ${UI.escape(c.name)}" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
              <div class="progress-bar ${UI.pctClass(pct)}">${pct}%</div>
            </div>
            <div class="small text-body-secondary mt-1">${done} de ${c.progress.centers} centros enviaron</div>` : ''}
          </li>`;
      }).join('');
    }
  } catch (err) {
    list.innerHTML = `<li class="list-group-item px-0 text-danger">${UI.escape(err.message)}</li>`;
  }

  const newsList = document.getElementById('latest-news');
  try {
    const news = await Api.get('/news?limit=3');
    newsList.innerHTML = news.items.length
      ? news.items.map((n) => `
        <li class="list-group-item px-0">
          <span class="d-block small news-date">${UI.formatDate(n.publishedAt)} · ${UI.escape(n.category)}</span>
          <a class="fw-semibold" href="noticias.html#${n.id}">${UI.escape(n.title)}</a>
        </li>`).join('')
      : '<li class="list-group-item px-0 text-body-secondary">No hay noticias publicadas.</li>';
  } catch (err) {
    newsList.innerHTML = `<li class="list-group-item px-0 text-danger">${UI.escape(err.message)}</li>`;
  }

  const notifList = document.getElementById('recent-notifications');
  document.addEventListener('sicen:notifications', (e) => {
    const items = e.detail.items.slice(0, 4);
    notifList.innerHTML = items.length
      ? items.map((n) => `
        <li class="list-group-item px-0">
          <div class="d-flex justify-content-between gap-2">
            <span class="${n.read ? '' : 'fw-semibold'}">${UI.escape(n.title)}</span>
            ${n.read ? '' : '<span class="badge text-bg-danger">Nueva</span>'}
          </div>
          <div class="small text-body-secondary">${UI.formatDate(n.createdAt, true)}</div>
        </li>`).join('')
      : '<li class="list-group-item px-0 text-body-secondary">No tiene notificaciones.</li>';
  });
  Layout.refreshUnread();
});
