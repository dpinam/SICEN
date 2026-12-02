/**
 * Censos (RF-006 a RF-009): configuración del periodo, transiciones de
 * estado y avance de recolección. El Supervisor ve la lista en modo consulta.
 */
Layout.init({ permission: ['census:manage', 'census:view'] }).then(async (user) => {
  const canManage = Session.hasPermission(user, 'census:manage');
  const tbody = document.getElementById('census-body');
  const count = document.getElementById('census-count');
  const newBtn = document.getElementById('new-census-btn');
  const modal = new bootstrap.Modal(document.getElementById('census-modal'));
  const form = document.getElementById('census-form');
  const formError = document.getElementById('census-form-error');
  const submitBtn = document.getElementById('census-submit');
  const f = {
    name: document.getElementById('cs-name'),
    year: document.getElementById('cs-year'),
    form: document.getElementById('cs-form'),
    start: document.getElementById('cs-start'),
    end: document.getElementById('cs-end'),
  };
  const ACTIONS = {
    open: { label: 'Abrir', icon: 'bi-play-fill', variant: 'success', from: ['CONFIGURED', 'PAUSED'], ask: 'Al abrir el censo los directores de centro podrán llenar el formulario y recibirán una notificación.' },
    pause: { label: 'Pausar', icon: 'bi-pause-fill', variant: 'warning', from: ['OPEN'], ask: 'Mientras esté pausado, los centros no podrán guardar ni enviar respuestas.' },
    close: { label: 'Cerrar', icon: 'bi-stop-fill', variant: 'danger', from: ['OPEN', 'PAUSED'], ask: 'Un censo cerrado no puede reabrirse. Los datos quedan disponibles para reportes.' },
  };

  let censuses = [];
  let editing = null;

  newBtn.classList.toggle('d-none', !canManage);

  function actionsFor(c) {
    if (!canManage) return '<span class="small text-body-secondary">Solo consulta</span>';
    const buttons = Object.entries(ACTIONS)
      .filter(([, a]) => a.from.includes(c.status))
      .map(([key, a]) => `<button type="button" class="btn btn-sm btn-outline-${a.variant}" data-action="${key}"><i class="bi ${a.icon} me-1" aria-hidden="true"></i>${a.label}</button>`);
    if (c.status === 'CONFIGURED') {
      buttons.push(`<button type="button" class="btn btn-sm btn-outline-primary" data-action="edit" aria-label="Editar ${UI.escape(c.name)}"><i class="bi bi-pencil" aria-hidden="true"></i></button>`);
      buttons.push(`<button type="button" class="btn btn-sm btn-outline-danger" data-action="delete" aria-label="Eliminar ${UI.escape(c.name)}"><i class="bi bi-trash" aria-hidden="true"></i></button>`);
    }
    return buttons.join(' ');
  }

  function render() {
    count.textContent = censuses.length;
    if (!censuses.length) {
      UI.emptyRow(tbody, 6, 'No hay censos configurados.');
      return;
    }
    tbody.innerHTML = censuses.map((c) => {
      const p = c.progress;
      const pct = p.centers ? Math.round((p.submitted / p.centers) * 100) : 0;
      return `
      <tr data-id="${c.id}">
        <td><span class="fw-semibold">${UI.escape(c.name)}</span><div class="small text-body-secondary">Año ${c.year}</div></td>
        <td>${UI.escape(c.form.title || '—')}</td>
        <td class="small text-nowrap">${UI.formatDate(c.startDate)}<br />${UI.formatDate(c.endDate)}</td>
        <td>${UI.badge(c.status)}</td>
        <td class="min-w-progress">
          <div class="progress" role="progressbar" aria-label="Avance de ${UI.escape(c.name)}" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
            <div class="progress-bar ${UI.pctClass(pct)}">${pct}%</div>
          </div>
          <div class="small text-body-secondary mt-1">${p.submitted}/${p.centers} enviados · ${p.accepted} aceptados · ${p.returned} devueltos</div>
        </td>
        <td class="text-end"><div class="d-flex flex-wrap gap-1 justify-content-end">${actionsFor(c)}</div></td>
      </tr>`;
    }).join('');
  }

  async function load() {
    UI.loadingRow(tbody, 6);
    try {
      censuses = await Api.get('/censuses');
      render();
    } catch (err) {
      UI.emptyRow(tbody, 6, err.message);
    }
  }

  async function openModal(census) {
    editing = census || null;
    UI.resetForm(form);
    UI.showError(formError, '');
    document.getElementById('census-modal-title').textContent = census ? `Editar: ${census.name}` : 'Configurar censo';
    try {
      const forms = await Api.get('/forms?status=published');
      UI.fillSelect(f.form, forms, { labelFn: (x) => x.title, placeholder: forms.length ? 'Seleccione un formulario' : 'No hay formularios publicados' });
    } catch (err) {
      UI.toast(err.message, 'danger');
      return;
    }
    const year = new Date().getFullYear() + 1;
    f.name.value = census ? census.name : `Censo Escolar ${year}`;
    f.year.value = census ? census.year : year;
    f.form.value = census ? census.form.id : '';
    f.start.value = census ? UI.toInputDate(census.startDate) : '';
    f.end.value = census ? UI.toInputDate(census.endDate) : '';
    modal.show();
  }

  f.start.addEventListener('change', () => { f.end.min = f.start.value; });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    UI.showError(formError, '');
    f.end.setCustomValidity(f.start.value && f.end.value && f.end.value <= f.start.value ? 'La fecha de cierre debe ser posterior a la de inicio' : '');
    if (!UI.validateForm(form)) {
      if (f.end.validationMessage) UI.showError(formError, f.end.validationMessage);
      return;
    }
    if (submitBtn.dataset.loading === '1') return;
    const body = {
      name: f.name.value.trim(),
      year: Number(f.year.value),
      formId: f.form.value,
      startDate: f.start.value,
      endDate: f.end.value,
    };
    UI.setLoading(submitBtn, true, 'Guardando...');
    try {
      const res = editing ? await Api.put(`/censuses/${editing.id}`, body) : await Api.post('/censuses', body);
      const idx = censuses.findIndex((c) => String(c.id) === String(res.census.id));
      if (idx >= 0) censuses[idx] = res.census; else censuses.unshift(res.census);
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
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const census = censuses.find((c) => String(c.id) === btn.closest('tr').dataset.id);
    const action = btn.dataset.action;
    if (action === 'edit') { openModal(census); return; }
    if (action === 'delete') {
      const ok = await UI.confirm({ title: 'Eliminar censo', message: `¿Eliminar el censo «${census.name}»?`, confirmText: 'Eliminar', variant: 'danger' });
      if (!ok) return;
      const res = await UI.run(btn, () => Api.delete(`/censuses/${census.id}`), { loadingText: '' });
      if (res) { censuses = censuses.filter((c) => c !== census); render(); }
      return;
    }
    const a = ACTIONS[action];
    const ok = await UI.confirm({ title: `${a.label} censo`, message: `${a.ask} ¿Desea ${a.label.toLowerCase()} «${census.name}»?`, confirmText: a.label, variant: a.variant });
    if (!ok) return;
    const res = await UI.run(btn, () => Api.patch(`/censuses/${census.id}/${action}`), { loadingText: '' });
    if (res && res.census) {
      Object.assign(census, res.census);
      render();
    }
  });

  newBtn.addEventListener('click', () => openModal(null));
  load();
});
