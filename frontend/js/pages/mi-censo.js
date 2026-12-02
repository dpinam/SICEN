/**
 * Mi censo (RF-010, RF-011): el director llena el formulario de su centro,
 * guarda borradores y lo envía para validación. Si el técnico lo devuelve,
 * se muestra el comentario y puede corregirlo y reenviarlo.
 */
Layout.init({ permission: 'forms:fill' }).then(async (user) => {
  const list = document.getElementById('census-list');
  const area = document.getElementById('fill-area');
  let current = null;

  if (!user.center) {
    list.innerHTML = '<p class="text-body-secondary mb-0">Su cuenta aún no está asignada como director de un centro educativo. Comuníquese con la Jefatura DAE.</p>';
    return;
  }

  function inputFor(field, value, disabled) {
    const id = `fld-${field.fieldId}`;
    const req = field.required ? 'required' : '';
    const dis = disabled ? 'disabled' : '';
    const star = field.required ? ' <span class="text-danger" aria-hidden="true">*</span>' : '';
    const label = `<label class="form-label" for="${id}">${UI.escape(field.label)}${star}</label>`;
    const v = value === undefined || value === null ? '' : value;
    switch (field.type) {
      case 'number':
        return `${label}<input type="number" class="form-control" id="${id}" name="${field.fieldId}" value="${UI.escape(v)}" ${field.min !== undefined && field.min !== null ? `min="${field.min}"` : ''} ${field.max !== undefined && field.max !== null ? `max="${field.max}"` : ''} step="1" ${req} ${dis} />
          <div class="invalid-feedback">Ingrese un número${field.min !== undefined && field.min !== null ? ` mayor o igual a ${field.min}` : ''}${field.max !== undefined && field.max !== null ? ` y menor o igual a ${field.max}` : ''}.</div>`;
      case 'select':
        return `${label}<select class="form-select" id="${id}" name="${field.fieldId}" ${req} ${dis}>
          <option value="">Seleccione...</option>
          ${field.options.map((o) => `<option value="${UI.escape(o)}" ${String(v) === o ? 'selected' : ''}>${UI.escape(o)}</option>`).join('')}
          </select><div class="invalid-feedback">Seleccione una opción.</div>`;
      case 'date':
        return `${label}<input type="date" class="form-control" id="${id}" name="${field.fieldId}" value="${UI.escape(v ? UI.toInputDate(v) : '')}" ${req} ${dis} /><div class="invalid-feedback">Indique la fecha.</div>`;
      case 'boolean':
        return `<span class="form-label d-block" id="${id}-label">${UI.escape(field.label)}${star}</span>
          <div role="radiogroup" aria-labelledby="${id}-label">
            <div class="form-check form-check-inline"><input class="form-check-input" type="radio" name="${field.fieldId}" id="${id}-si" value="true" ${v === true ? 'checked' : ''} ${req} ${dis} /><label class="form-check-label" for="${id}-si">Sí</label></div>
            <div class="form-check form-check-inline"><input class="form-check-input" type="radio" name="${field.fieldId}" id="${id}-no" value="false" ${v === false ? 'checked' : ''} ${req} ${dis} /><label class="form-check-label" for="${id}-no">No</label></div>
          </div>`;
      default:
        return `${label}<input type="text" class="form-control" id="${id}" name="${field.fieldId}" value="${UI.escape(v)}" maxlength="500" ${req} ${dis} /><div class="invalid-feedback">Este campo es obligatorio.</div>`;
    }
  }

  function readValues(formEl, fields) {
    const values = {};
    fields.forEach((field) => {
      if (field.type === 'boolean') {
        const checked = formEl.querySelector(`input[name="${field.fieldId}"]:checked`);
        if (checked) values[field.fieldId] = checked.value === 'true';
        return;
      }
      const el = formEl.elements[field.fieldId];
      if (!el || el.value === '') return;
      values[field.fieldId] = field.type === 'number' ? Number(el.value) : el.value;
    });
    return values;
  }

  function renderSubmission(s) {
    current = s;
    const editable = s.census.status === 'OPEN' && ['draft', 'returned'].includes(s.status);
    const statusMsg = {
      draft: ['info', 'bi-pencil', 'Borrador: puede guardar el avance y enviarlo cuando esté completo.'],
      submitted: ['primary', 'bi-hourglass-split', `Enviado el ${UI.formatDate(s.submittedAt, true)}. Está en revisión por el Técnico DAE.`],
      accepted: ['success', 'bi-patch-check', `Aceptado el ${UI.formatDate(s.validatedAt, true)}. ¡Gracias por completar el censo!`],
      returned: ['danger', 'bi-arrow-return-left', 'Devuelto por el Técnico DAE. Corrija los datos y vuelva a enviarlo.'],
    }[s.status];
    const history = s.validations.length
      ? `<h3 class="h6 mt-4">Historial de validaciones</h3><ul class="list-group list-group-flush">${s.validations.map((v) => `
        <li class="list-group-item px-0">${UI.badge(v.result)} <span class="small text-body-secondary ms-1">${UI.formatDate(v.createdAt, true)} · ${UI.escape(v.technician)}</span>
        ${v.comment ? `<div class="small mt-1">${UI.escape(v.comment)}</div>` : ''}</li>`).join('')}</ul>`
      : '';

    area.innerHTML = `
      <div class="d-flex flex-column flex-md-row justify-content-between gap-2 mb-3">
        <div>
          <h2 class="h5 card-title-accent mb-1" id="fill-title">${UI.escape(s.form.title)}</h2>
          <p class="small text-body-secondary mb-0">${UI.escape(s.census.name)} · ${UI.escape(s.center.name)} (${UI.escape(s.center.code)}) · cierra el ${UI.formatDate(s.census.endDate)}</p>
        </div>
        <div>${UI.badge(s.status)}</div>
      </div>
      <div class="alert alert-${statusMsg[0]} d-flex gap-2" role="status"><i class="bi ${statusMsg[1]}" aria-hidden="true"></i><div>${UI.escape(statusMsg[2])}
        ${s.status === 'returned' && s.lastComment ? `<div class="fw-semibold mt-1">Comentario: ${UI.escape(s.lastComment)}</div>` : ''}</div></div>
      ${s.form.description ? `<p>${UI.escape(s.form.description)}</p>` : ''}
      <div class="alert alert-danger d-none" role="alert" id="fill-error"></div>
      <form id="fill-form" novalidate>
        <div class="row g-3">
          ${s.form.fields.map((field) => `<div class="${field.type === 'text' ? 'col-12' : 'col-12 col-md-6'}">${inputFor(field, s.values[field.fieldId], !editable)}</div>`).join('')}
        </div>
        ${editable ? `
        <div class="d-flex flex-column flex-sm-row gap-2 justify-content-end mt-4">
          <button type="button" class="btn btn-outline-primary" id="save-btn"><i class="bi bi-floppy me-1" aria-hidden="true"></i>Guardar borrador</button>
          <button type="submit" class="btn btn-primary" id="submit-btn"><i class="bi bi-send me-1" aria-hidden="true"></i>Enviar para validación</button>
        </div>` : ''}
      </form>
      ${history}`;

    if (!editable) return;
    const formEl = document.getElementById('fill-form');
    const errorEl = document.getElementById('fill-error');
    const saveBtn = document.getElementById('save-btn');
    const submitBtn = document.getElementById('submit-btn');

    saveBtn.addEventListener('click', async () => {
      UI.showError(errorEl, '');
      const values = readValues(formEl, s.form.fields);
      const res = await UI.run(saveBtn, () => Api.put(`/submissions/${s.id}/responses`, { values }), { loadingText: 'Guardando...' });
      if (res && res.submission) current = res.submission;
    });

    formEl.addEventListener('submit', async (e) => {
      e.preventDefault();
      UI.showError(errorEl, '');
      if (!UI.validateForm(formEl)) {
        UI.showError(errorEl, 'Revise los campos marcados: hay datos obligatorios o fuera de rango.');
        const first = formEl.querySelector(':invalid');
        if (first) first.focus();
        return;
      }
      if (submitBtn.dataset.loading === '1') return;
      const ok = await UI.confirm({
        title: 'Enviar formulario',
        message: 'Una vez enviado no podrá modificarlo, salvo que el Técnico DAE lo devuelva. ¿Desea enviarlo?',
        confirmText: 'Enviar',
      });
      if (!ok) return;
      UI.setLoading(submitBtn, true, 'Enviando...');
      saveBtn.disabled = true;
      try {
        const res = await Api.post(`/submissions/${s.id}/submit`, { values: readValues(formEl, s.form.fields) });
        UI.toast(res.message);
        renderSubmission(res.submission);
        loadList();
      } catch (err) {
        UI.showError(errorEl, err.message);
        UI.setLoading(submitBtn, false);
        saveBtn.disabled = false;
      }
    });
  }

  async function openCensus(censusId) {
    list.querySelectorAll('[data-census]').forEach((b) => {
      const active = b.dataset.census === censusId;
      b.classList.toggle('active', active);
      b.setAttribute('aria-current', active ? 'true' : 'false');
    });
    area.innerHTML = '<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Cargando formulario...';
    try {
      renderSubmission(await Api.get(`/submissions/my/${censusId}`));
    } catch (err) {
      area.innerHTML = `<div class="alert alert-danger mb-0" role="alert">${UI.escape(err.message)}</div>`;
    }
  }

  async function loadList() {
    try {
      const censuses = await Api.get('/censuses');
      if (!censuses.length) {
        list.innerHTML = '<p class="text-body-secondary mb-0">No hay censos abiertos en este momento.</p>';
        return;
      }
      list.innerHTML = censuses.map((c) => `
        <button type="button" class="list-group-item list-group-item-action ${current && String(current.census.id) === String(c.id) ? 'active' : ''}" data-census="${c.id}" role="listitem">
          <span class="d-block fw-semibold">${UI.escape(c.name)}</span>
          <span class="d-block small">Cierra el ${UI.formatDate(c.endDate)}</span>
        </button>`).join('');
      list.querySelectorAll('[data-census]').forEach((b) => b.addEventListener('click', () => openCensus(b.dataset.census)));
      if (!current && censuses.length === 1) openCensus(String(censuses[0].id));
    } catch (err) {
      list.innerHTML = `<p class="text-danger mb-0">${UI.escape(err.message)}</p>`;
    }
  }

  loadList();
});
