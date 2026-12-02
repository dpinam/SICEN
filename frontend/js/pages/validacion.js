/**
 * Validación (RF-012 a RF-014): bandeja del Técnico DAE con los formularios
 * de sus centros asignados, reglas automáticas y aceptación o devolución.
 */
Layout.init({ permission: 'submissions:validate' }).then(async () => {
  const tbody = document.getElementById('inbox-body');
  const count = document.getElementById('inbox-count');
  const censusFilter = document.getElementById('v-census');
  const statusFilter = document.getElementById('v-status');
  const modal = new bootstrap.Modal(document.getElementById('review-modal'));
  const comment = document.getElementById('review-comment');
  const acceptBtn = document.getElementById('accept-btn');
  const returnBtn = document.getElementById('return-btn');
  const actions = document.getElementById('review-actions');
  let items = [];
  let current = null;

  try {
    const censuses = await Api.get('/censuses');
    UI.fillSelect(censusFilter, censuses, { placeholder: 'Todos los censos' });
  } catch (err) {
    UI.toast(err.message, 'danger');
  }

  async function load() {
    UI.loadingRow(tbody, 6);
    const params = new URLSearchParams();
    if (censusFilter.value) params.set('censusId', censusFilter.value);
    if (statusFilter.value) params.set('status', statusFilter.value);
    try {
      items = await Api.get(`/submissions?${params}`);
      count.textContent = items.length;
      if (!items.length) {
        UI.emptyRow(tbody, 6, 'No hay formularios en esta bandeja.');
        return;
      }
      tbody.innerHTML = items.map((s) => `
        <tr data-id="${s.id}">
          <td><span class="fw-semibold">${UI.escape(s.center.name)}</span><div class="small text-body-secondary">${UI.escape(s.center.code)}</div></td>
          <td>${UI.escape(s.center.region)}</td>
          <td>${UI.escape(s.census.name)}</td>
          <td>${UI.badge(s.status)}</td>
          <td class="small">${UI.formatDate(s.submittedAt, true)}</td>
          <td class="text-end"><button type="button" class="btn btn-sm ${s.status === 'submitted' ? 'btn-primary' : 'btn-outline-primary'}" data-action="review">${s.status === 'submitted' ? 'Revisar' : 'Ver'}</button></td>
        </tr>`).join('');
    } catch (err) {
      UI.emptyRow(tbody, 6, err.message);
    }
  }

  function formatValue(field, value) {
    if (value === undefined || value === null || value === '') return '<span class="text-body-secondary">Sin respuesta</span>';
    if (field.type === 'boolean') return value ? 'Sí' : 'No';
    if (field.type === 'date') return UI.formatDate(value);
    return UI.escape(value);
  }

  async function openReview(id) {
    try {
      const [s, checks] = await Promise.all([Api.get(`/submissions/${id}`), Api.get(`/submissions/${id}/checks`)]);
      current = { ...s, checks };
    } catch (err) {
      UI.toast(err.message, 'danger');
      return;
    }
    const s = current;
    document.getElementById('review-title').textContent = `${s.center.name} (${s.center.code}) · ${s.census.name}`;
    document.getElementById('review-answers').innerHTML = s.form.fields.map((f) => `
      <tr><th scope="row" class="fw-normal">${UI.escape(f.label)}</th><td class="fw-semibold">${formatValue(f, s.values[f.fieldId])}</td></tr>`).join('');
    document.getElementById('review-checks').innerHTML = s.checks.checks.map((c) => `
      <li class="list-group-item d-flex gap-2 align-items-start">
        <i class="bi ${c.passed ? 'bi-check-circle-fill text-success' : 'bi-x-circle-fill text-danger'}" aria-hidden="true"></i>
        <span><span class="visually-hidden">${c.passed ? 'Cumple:' : 'No cumple:'}</span><span class="fw-semibold">${UI.escape(c.rule)}</span><span class="d-block small text-body-secondary">${UI.escape(c.message)}</span></span>
      </li>`).join('') || '<li class="list-group-item text-body-secondary">Sin reglas configuradas.</li>';
    document.getElementById('review-history').innerHTML = s.validations.map((v) => `
      <li class="list-group-item px-0">${UI.badge(v.result)} <span class="small text-body-secondary">${UI.formatDate(v.createdAt, true)} · ${UI.escape(v.technician)}</span>
      ${v.comment ? `<div class="small">${UI.escape(v.comment)}</div>` : ''}</li>`).join('') || '<li class="list-group-item px-0 text-body-secondary">Sin validaciones previas.</li>';
    comment.value = '';
    comment.classList.remove('is-invalid');
    const pending = s.status === 'submitted';
    actions.classList.toggle('d-none', !pending);
    comment.disabled = !pending;
    acceptBtn.disabled = !s.checks.passed;
    acceptBtn.title = s.checks.passed ? '' : 'El formulario no supera todas las reglas de validación';
    modal.show();
  }

  async function review(result, btn) {
    const text = comment.value.trim();
    if (result === 'return' && text.length < 5) {
      comment.classList.add('is-invalid');
      comment.focus();
      return;
    }
    comment.classList.remove('is-invalid');
    const res = await UI.run(btn, () => Api.patch(`/submissions/${current.id}/${result}`, { comment: text }), { loadingText: result === 'accept' ? 'Aceptando...' : 'Devolviendo...' });
    if (res) {
      modal.hide();
      load();
    }
  }

  acceptBtn.addEventListener('click', () => review('accept', acceptBtn));
  returnBtn.addEventListener('click', () => review('return', returnBtn));
  comment.addEventListener('input', () => { if (comment.value.trim().length >= 5) comment.classList.remove('is-invalid'); });
  tbody.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action="review"]');
    if (btn) openReview(btn.closest('tr').dataset.id);
  });
  [censusFilter, statusFilter].forEach((el) => el.addEventListener('change', load));
  document.getElementById('inbox-filter').addEventListener('submit', (e) => e.preventDefault());
  load();
});
