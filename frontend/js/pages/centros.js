/**
 * Centros educativos y asignación de técnicos (RF-020): CRUD de centros,
 * director a cargo y técnico DAE responsable de validar sus formularios.
 */
Layout.init({ permission: 'centers:manage' }).then(async () => {
  const tbody = document.getElementById('centers-body');
  const count = document.getElementById('centers-count');
  const filterRegion = document.getElementById('filter-region');
  const modal = new bootstrap.Modal(document.getElementById('center-modal'));
  const form = document.getElementById('center-form');
  const formError = document.getElementById('center-form-error');
  const submitBtn = document.getElementById('center-submit');
  const assignModal = new bootstrap.Modal(document.getElementById('assign-modal'));
  const assignForm = document.getElementById('assign-form');
  const assignBtn = document.getElementById('assign-submit');
  const unassignBtn = document.getElementById('unassign-btn');
  const f = {
    code: document.getElementById('c-code'),
    name: document.getElementById('c-name'),
    region: document.getElementById('c-region'),
    circuit: document.getElementById('c-circuit'),
    director: document.getElementById('c-director'),
    status: document.getElementById('c-status'),
    technician: document.getElementById('a-technician'),
  };

  let centers = [];
  let directors = [];
  let editing = null;
  let assigning = null;

  const regionItems = UI.REGIONS.map((r) => ({ id: r, name: r }));
  UI.fillSelect(filterRegion, regionItems, { placeholder: 'Todas las direcciones regionales' });
  UI.fillSelect(f.region, regionItems, { placeholder: 'Seleccione...' });

  const [dirs, techs] = await Promise.all([
    Api.get(`/users?role=${encodeURIComponent('Director de Centro Educativo')}&status=active`),
    Api.get(`/users?role=${encodeURIComponent('Técnico DAE')}&status=active`),
  ]);
  directors = dirs;
  UI.fillSelect(f.technician, techs, { labelFn: (u) => `${UI.personName(u)} (${u.email})`, placeholder: 'Seleccione un técnico' });

  function render() {
    const list = centers.filter((c) => !filterRegion.value || c.region === filterRegion.value);
    count.textContent = list.length;
    if (!list.length) {
      UI.emptyRow(tbody, 7, 'No hay centros educativos registrados.');
      return;
    }
    tbody.innerHTML = list.map((c) => `
      <tr data-id="${c.id}">
        <td class="fw-semibold text-nowrap">${UI.escape(c.code)}</td>
        <td>${UI.escape(c.name)}${c.circuit ? `<div class="small text-body-secondary">Circuito ${UI.escape(c.circuit)}</div>` : ''}</td>
        <td>${UI.escape(c.region)}</td>
        <td>${c.director ? UI.escape(UI.personName(c.director)) : '<span class="text-body-secondary">Sin director</span>'}</td>
        <td>${c.technician ? UI.escape(UI.personName(c.technician)) : '<span class="badge text-bg-warning">Sin asignar</span>'}</td>
        <td>${UI.badge(c.status)}</td>
        <td class="text-end text-nowrap">
          <button type="button" class="btn btn-sm btn-outline-primary" data-action="assign" aria-label="Asignar técnico a ${UI.escape(c.name)}"><i class="bi bi-person-gear" aria-hidden="true"></i></button>
          <button type="button" class="btn btn-sm btn-outline-primary" data-action="edit" aria-label="Editar ${UI.escape(c.name)}"><i class="bi bi-pencil" aria-hidden="true"></i></button>
          <button type="button" class="btn btn-sm btn-outline-danger" data-action="delete" aria-label="Eliminar ${UI.escape(c.name)}"><i class="bi bi-trash" aria-hidden="true"></i></button>
        </td>
      </tr>`).join('');
  }

  async function load() {
    UI.loadingRow(tbody, 7);
    try {
      centers = await Api.get('/centers');
      render();
    } catch (err) {
      UI.emptyRow(tbody, 7, err.message);
    }
  }

  function fillDirectors(current) {
    const taken = new Set(centers.filter((c) => c.director && c !== editing).map((c) => String(c.director.id)));
    const free = directors.filter((d) => !taken.has(String(d.id)) || (current && String(d.id) === String(current.id)));
    UI.fillSelect(f.director, free, { labelFn: (u) => `${UI.personName(u)} (${u.email})`, placeholder: 'Sin director asignado' });
  }

  function openModal(center) {
    editing = center || null;
    UI.resetForm(form);
    UI.showError(formError, '');
    document.getElementById('center-modal-title').textContent = center ? `Editar centro ${center.code}` : 'Nuevo centro educativo';
    fillDirectors(center && center.director);
    f.code.value = center ? center.code : '';
    f.name.value = center ? center.name : '';
    if (center && !UI.REGIONS.includes(center.region)) {
      f.region.insertAdjacentHTML('beforeend', `<option value="${UI.escape(center.region)}">${UI.escape(center.region)}</option>`);
    }
    f.region.value = center ? center.region : '';
    f.circuit.value = center ? center.circuit : '';
    f.director.value = center && center.director ? center.director.id : '';
    f.status.value = center ? center.status : 'active';
    modal.show();
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    UI.showError(formError, '');
    if (!UI.validateForm(form) || submitBtn.dataset.loading === '1') return;
    const body = {
      code: f.code.value.trim().toUpperCase(),
      name: f.name.value.trim(),
      region: f.region.value,
      circuit: f.circuit.value.trim(),
      directorId: f.director.value || null,
      status: f.status.value,
    };
    UI.setLoading(submitBtn, true, 'Guardando...');
    try {
      const res = editing ? await Api.put(`/centers/${editing.id}`, body) : await Api.post('/centers', body);
      const idx = centers.findIndex((c) => String(c.id) === String(res.center.id));
      if (idx >= 0) centers[idx] = res.center; else centers.push(res.center);
      centers.sort((a, b) => a.name.localeCompare(b.name));
      render();
      modal.hide();
      UI.toast(res.message);
    } catch (err) {
      UI.showError(formError, err.message);
    } finally {
      UI.setLoading(submitBtn, false);
    }
  });

  assignForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!UI.validateForm(assignForm)) return;
    const res = await UI.run(assignBtn, () => Api.post('/assignments', { technicianId: f.technician.value, centerId: assigning.id }), { loadingText: 'Asignando...' });
    if (res) {
      assigning.technician = res.assignment.technician;
      render();
      assignModal.hide();
    }
  });

  unassignBtn.addEventListener('click', async () => {
    const list = await Api.get('/assignments');
    const current = list.find((a) => a.center && String(a.center.id) === String(assigning.id));
    if (!current) return;
    const res = await UI.run(unassignBtn, () => Api.delete(`/assignments/${current.id}`), { loadingText: 'Quitando...' });
    if (res) {
      assigning.technician = null;
      render();
      assignModal.hide();
    }
  });

  tbody.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const center = centers.find((c) => String(c.id) === btn.closest('tr').dataset.id);
    if (btn.dataset.action === 'edit') openModal(center);
    if (btn.dataset.action === 'assign') {
      assigning = center;
      UI.resetForm(assignForm);
      document.getElementById('assign-center-name').textContent = `${center.name} (${center.code})`;
      f.technician.value = center.technician ? center.technician.id : '';
      unassignBtn.classList.toggle('d-none', !center.technician);
      assignModal.show();
    }
    if (btn.dataset.action === 'delete') {
      const ok = await UI.confirm({
        title: 'Eliminar centro educativo',
        message: `¿Eliminar el centro ${center.name} (${center.code})? Solo es posible si no tiene formularios censales registrados.`,
        confirmText: 'Eliminar',
        variant: 'danger',
      });
      if (!ok) return;
      const res = await UI.run(btn, () => Api.delete(`/centers/${center.id}`), { loadingText: '' });
      if (res) { centers = centers.filter((c) => c !== center); render(); }
    }
  });

  document.getElementById('new-center-btn').addEventListener('click', () => openModal(null));
  filterRegion.addEventListener('change', render);
  load();
});
