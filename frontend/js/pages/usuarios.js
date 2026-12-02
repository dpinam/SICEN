/**
 * Gestión de usuarios (RF-002, RF-019): alta, edición, cambio de estado,
 * eliminación y detalle de colaboradores. La tabla se actualiza sin recargar.
 */
Layout.init({ permission: 'users:manage' }).then(async (me) => {
  const tbody = document.getElementById('users-body');
  const count = document.getElementById('users-count');
  const filterText = document.getElementById('filter-text');
  const filterRole = document.getElementById('filter-role');
  const filterStatus = document.getElementById('filter-status');
  const modalEl = document.getElementById('user-modal');
  const modal = new bootstrap.Modal(modalEl);
  const form = document.getElementById('user-form');
  const formError = document.getElementById('user-form-error');
  const submitBtn = document.getElementById('user-submit');
  const f = {
    username: document.getElementById('u-username'),
    fullName: document.getElementById('u-fullname'),
    email: document.getElementById('u-email'),
    password: document.getElementById('u-password'),
    role: document.getElementById('u-role'),
  };

  let users = [];
  let editing = null;

  const roles = await Api.get('/roles');
  UI.fillSelect(filterRole, roles, { valueKey: 'name', placeholder: 'Todos los roles' });
  UI.fillSelect(f.role, roles, { valueKey: 'name', placeholder: 'Seleccione un rol' });

  function render() {
    const text = filterText.value.trim().toLowerCase();
    const list = users.filter((u) => (!filterRole.value || u.role === filterRole.value)
      && (!filterStatus.value || u.status === filterStatus.value)
      && (!text || [u.username, u.fullName, u.email].some((v) => (v || '').toLowerCase().includes(text))));
    count.textContent = list.length;
    if (!list.length) {
      UI.emptyRow(tbody, 7, 'No hay colaboradores que coincidan con el filtro.');
      return;
    }
    tbody.innerHTML = list.map((u) => {
      const self = String(u.id) === String(me.id);
      return `
      <tr class="row-clickable" data-id="${u.id}" tabindex="0">
        <td class="fw-semibold">${UI.escape(u.username)}${self ? ' <span class="badge text-bg-light border">Usted</span>' : ''}</td>
        <td>${UI.escape(u.fullName || '—')}</td>
        <td class="text-break">${UI.escape(u.email)}</td>
        <td>${UI.escape(u.role)}</td>
        <td>${UI.badge(u.status)}</td>
        <td class="small">${UI.formatDate(u.createdAt)}</td>
        <td class="text-end text-nowrap">
          <button type="button" class="btn btn-sm btn-outline-primary" data-action="edit" aria-label="Editar ${UI.escape(u.username)}"><i class="bi bi-pencil" aria-hidden="true"></i></button>
          ${self ? '' : `
          <button type="button" class="btn btn-sm btn-outline-secondary" data-action="status" aria-label="${u.status === 'active' ? 'Desactivar' : 'Activar'} ${UI.escape(u.username)}">
            <i class="bi ${u.status === 'active' ? 'bi-toggle-on' : 'bi-toggle-off'}" aria-hidden="true"></i>
          </button>
          <button type="button" class="btn btn-sm btn-outline-danger" data-action="delete" aria-label="Eliminar ${UI.escape(u.username)}"><i class="bi bi-trash" aria-hidden="true"></i></button>`}
        </td>
      </tr>`;
    }).join('');
  }

  async function load() {
    UI.loadingRow(tbody, 7);
    try {
      users = await Api.get('/users');
      render();
    } catch (err) {
      UI.emptyRow(tbody, 7, err.message);
    }
  }

  function openModal(user) {
    editing = user || null;
    UI.resetForm(form);
    UI.showError(formError, '');
    document.getElementById('user-modal-title').textContent = user ? `Editar colaborador: ${user.username}` : 'Nuevo colaborador';
    document.getElementById('u-password-hint').textContent = user ? '(déjela vacía para no cambiarla)' : '(temporal, mínimo 8 caracteres)';
    f.password.required = !user;
    f.username.value = user ? user.username : '';
    f.fullName.value = user ? user.fullName : '';
    f.email.value = user ? user.email : '';
    f.password.value = '';
    f.role.value = user ? user.role : '';
    f.role.disabled = Boolean(user && String(user.id) === String(me.id));
    modal.show();
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    UI.showError(formError, '');
    if (!UI.validateForm(form)) return;
    const body = {
      username: f.username.value.trim(),
      fullName: f.fullName.value.trim(),
      email: f.email.value.trim(),
    };
    if (!f.role.disabled) body.roleName = f.role.value;
    if (f.password.value) body.password = f.password.value;
    if (submitBtn.dataset.loading === '1') return;
    UI.setLoading(submitBtn, true, 'Guardando...');
    try {
      const res = editing ? await Api.put(`/users/${editing.id}`, body) : await Api.post('/users', body);
      const idx = users.findIndex((u) => String(u.id) === String(res.user.id));
      if (idx >= 0) users[idx] = res.user; else users.unshift(res.user);
      render();
      modal.hide();
      UI.toast(res.message);
    } catch (err) {
      UI.showError(formError, err.message);
    } finally {
      UI.setLoading(submitBtn, false);
    }
  });

  tbody.addEventListener('click', async (e) => {
    const row = e.target.closest('tr[data-id]');
    if (!row) return;
    const user = users.find((u) => String(u.id) === row.dataset.id);
    const btn = e.target.closest('[data-action]');
    if (!btn) {
      UserPanel.show({ ...user, title: 'Detalle del colaborador' });
      return;
    }
    if (btn.dataset.action === 'edit') openModal(user);
    if (btn.dataset.action === 'status') {
      const next = user.status === 'active' ? 'inactive' : 'active';
      const res = await UI.run(btn, () => Api.patch(`/users/${user.id}/status`, { status: next }), { loadingText: '' });
      if (res && res.user) { Object.assign(user, res.user); render(); }
    }
    if (btn.dataset.action === 'delete') {
      const ok = await UI.confirm({
        title: 'Eliminar colaborador',
        message: `¿Eliminar definitivamente la cuenta de ${user.fullName || user.username}? Esta acción no se puede deshacer.`,
        confirmText: 'Eliminar',
        variant: 'danger',
      });
      if (!ok) return;
      const res = await UI.run(btn, () => Api.delete(`/users/${user.id}`), { loadingText: '' });
      if (res) { users = users.filter((u) => u !== user); render(); }
    }
  });

  tbody.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.matches('tr[data-id]')) e.target.click();
  });

  document.getElementById('new-user-btn').addEventListener('click', () => openModal(null));
  [filterText, filterRole, filterStatus].forEach((el) => el.addEventListener('input', render));
  document.getElementById('users-filter').addEventListener('submit', (e) => e.preventDefault());

  load();
});
