/**
 * Notificaciones (RF-017): bandeja personal y envío de comunicados por rol.
 * La lista se actualiza sin recargar la página.
 */
Layout.init({ permission: 'notifications:view' }).then(async (user) => {
  const list = document.getElementById('notification-list');
  const unread = document.getElementById('unread-count');
  const readAllBtn = document.getElementById('read-all-btn');
  const sendSection = document.getElementById('send-section');
  const sendForm = document.getElementById('send-form');
  const sendBtn = document.getElementById('send-btn');
  const sendError = document.getElementById('send-error');
  const roleSel = document.getElementById('n-role');
  const TYPE = { info: ['bi-info-circle', 'primary', 'Informativo'], alert: ['bi-exclamation-triangle', 'danger', 'Alerta'], reminder: ['bi-alarm', 'warning', 'Recordatorio'] };
  let items = [];

  function render() {
    const n = items.filter((i) => !i.read).length;
    unread.textContent = n;
    unread.classList.toggle('d-none', n === 0);
    readAllBtn.disabled = n === 0;
    if (!items.length) {
      list.innerHTML = '<li class="list-group-item px-0 text-body-secondary">No tiene notificaciones.</li>';
      return;
    }
    list.innerHTML = items.map((i) => {
      const [icon, variant, label] = TYPE[i.type] || TYPE.info;
      return `
      <li class="list-group-item px-0 d-flex gap-3" data-id="${i.id}">
        <i class="bi ${icon} text-${variant} fs-5" aria-hidden="true"></i>
        <div class="flex-grow-1">
          <div class="d-flex flex-wrap justify-content-between gap-2">
            <span class="${i.read ? '' : 'fw-bold'}">${UI.escape(i.title)}</span>
            <span class="small text-body-secondary">${UI.formatDate(i.createdAt, true)}</span>
          </div>
          <p class="mb-1 small">${UI.escape(i.message)}</p>
          <span class="visually-hidden">Tipo: ${label}.</span>
          <div class="d-flex gap-2">
            ${i.read ? '<span class="small text-body-secondary">Leída</span>' : '<button type="button" class="btn btn-link btn-sm p-0" data-action="read">Marcar como leída</button>'}
            <button type="button" class="btn btn-link btn-sm p-0 text-danger ms-auto" data-action="delete" aria-label="Eliminar notificación ${UI.escape(i.title)}">Eliminar</button>
          </div>
        </div>
      </li>`;
    }).join('');
  }

  async function load() {
    try {
      items = (await Api.get('/notifications')).items;
      render();
    } catch (err) {
      list.innerHTML = `<li class="list-group-item px-0 text-danger">${UI.escape(err.message)}</li>`;
    }
  }

  list.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const item = items.find((i) => String(i.id) === btn.closest('[data-id]').dataset.id);
    if (btn.dataset.action === 'read') {
      const res = await UI.run(btn, () => Api.patch(`/notifications/${item.id}/read`), { loadingText: '' });
      if (res) { item.read = true; render(); Layout.refreshUnread(); }
    }
    if (btn.dataset.action === 'delete') {
      const res = await UI.run(btn, () => Api.delete(`/notifications/${item.id}`), { loadingText: '' });
      if (res) { items = items.filter((i) => i !== item); render(); Layout.refreshUnread(); }
    }
  });

  readAllBtn.addEventListener('click', async () => {
    const res = await UI.run(readAllBtn, () => Api.patch('/notifications/read-all'), { loadingText: 'Marcando...' });
    if (res) { items.forEach((i) => { i.read = true; }); render(); Layout.refreshUnread(); }
  });

  if (Session.hasPermission(user, 'notifications:send')) {
    sendSection.classList.remove('d-none');
    const roles = Session.hasPermission(user, 'users:manage')
      ? (await Api.get('/roles')).map((r) => r.name)
      : ['Director de Centro Educativo'];
    UI.fillSelect(roleSel, roles.map((r) => ({ id: r, name: r })));
    roleSel.value = 'Director de Centro Educativo';

    sendForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      UI.showError(sendError, '');
      if (!UI.validateForm(sendForm) || sendBtn.dataset.loading === '1') return;
      UI.setLoading(sendBtn, true, 'Enviando...');
      try {
        const res = await Api.post('/notifications', {
          roleName: roleSel.value,
          type: document.getElementById('n-type').value,
          title: document.getElementById('n-title').value.trim(),
          message: document.getElementById('n-message').value.trim(),
        });
        UI.toast(res.message);
        UI.resetForm(sendForm);
        roleSel.value = 'Director de Centro Educativo';
        load();
        Layout.refreshUnread();
      } catch (err) {
        UI.showError(sendError, err.message);
      } finally {
        UI.setLoading(sendBtn, false);
      }
    });
  }

  load();
});
