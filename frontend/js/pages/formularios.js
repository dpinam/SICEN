/**
 * Formularios censales (RF-003, RF-004, RF-005): constructor de campos
 * dinámicos, publicación y borrado lógico.
 */
Layout.init({ permission: 'forms:manage' }).then(() => {
  const grid = document.getElementById('forms-grid');
  const count = document.getElementById('forms-count');
  const modal = new bootstrap.Modal(document.getElementById('form-modal'));
  const form = document.getElementById('form-form');
  const formError = document.getElementById('form-form-error');
  const lockedMsg = document.getElementById('form-locked');
  const submitBtn = document.getElementById('form-submit');
  const fieldsList = document.getElementById('fields-list');
  const template = document.getElementById('field-template');
  const addFieldBtn = document.getElementById('add-field-btn');
  const TYPE_LABEL = { text: 'Texto', number: 'Número', select: 'Selección', date: 'Fecha', boolean: 'Sí / No' };

  let forms = [];
  let editing = null;
  let fieldSeq = 0;

  function slug(text) {
    const s = text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
      .replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40);
    return /^[a-z]/.test(s) ? s : `c_${s}`.slice(0, 40);
  }

  function syncType(row) {
    const type = row.querySelector('[data-k="type"]').value;
    row.querySelectorAll('[data-show]').forEach((el) => el.classList.toggle('d-none', el.dataset.show !== type));
    row.querySelector('[data-k="options"]').required = type === 'select';
  }

  function addField(data = {}, locked = false) {
    const node = template.content.firstElementChild.cloneNode(true);
    fieldSeq += 1;
    node.querySelectorAll('[data-k]').forEach((input) => {
      const id = `fld-${fieldSeq}-${input.dataset.k}`;
      input.id = id;
      const label = input.closest('div').querySelector('label');
      if (label) label.htmlFor = id;
    });
    const get = (k) => node.querySelector(`[data-k="${k}"]`);
    get('label').value = data.label || '';
    get('fieldId').value = data.fieldId || '';
    get('type').value = data.type || 'text';
    get('required').checked = Boolean(data.required);
    get('options').value = (data.options || []).join(', ');
    get('min').value = data.min ?? '';
    get('max').value = data.max ?? '';
    get('fieldId').dataset.auto = data.fieldId ? '0' : '1';
    get('label').addEventListener('input', () => {
      if (get('fieldId').dataset.auto === '1') get('fieldId').value = slug(get('label').value);
    });
    get('fieldId').addEventListener('input', () => { get('fieldId').dataset.auto = '0'; });
    get('type').addEventListener('change', () => syncType(node));
    node.querySelector('[data-remove]').addEventListener('click', () => {
      if (fieldsList.children.length === 1) {
        UI.toast('El formulario debe tener al menos un campo.', 'warning');
        return;
      }
      node.remove();
    });
    node.querySelectorAll('input, select, button').forEach((el) => { el.disabled = locked; });
    syncType(node);
    fieldsList.appendChild(node);
    if (!locked && !data.label) get('label').focus();
  }

  function readFields() {
    return [...fieldsList.children].map((row) => {
      const get = (k) => row.querySelector(`[data-k="${k}"]`);
      const field = {
        label: get('label').value.trim(),
        fieldId: get('fieldId').value.trim(),
        type: get('type').value,
        required: get('required').checked,
      };
      if (field.type === 'select') field.options = get('options').value.split(',').map((o) => o.trim()).filter(Boolean);
      if (field.type === 'number') {
        if (get('min').value !== '') field.min = Number(get('min').value);
        if (get('max').value !== '') field.max = Number(get('max').value);
      }
      return field;
    });
  }

  function render() {
    count.textContent = forms.length;
    if (!forms.length) {
      grid.innerHTML = '<div class="col-12"><p class="text-body-secondary">Aún no hay formularios. Cree el primero con el botón «Nuevo formulario».</p></div>';
      return;
    }
    grid.innerHTML = forms.map((fm) => `
      <div class="col">
        <article class="card h-100 shadow-sm" data-id="${fm.id}">
          <div class="card-body d-flex flex-column">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
              <h3 class="h6 card-title mb-0">${UI.escape(fm.title)}</h3>${UI.badge(fm.status)}
            </div>
            <p class="small text-body-secondary flex-grow-1">${UI.escape(fm.description || 'Sin descripción')}</p>
            <ul class="list-inline small mb-3">
              <li class="list-inline-item"><i class="bi bi-list-ul me-1" aria-hidden="true"></i>${fm.fields.length} campos</li>
              <li class="list-inline-item"><i class="bi bi-calendar2-range me-1" aria-hidden="true"></i>${fm.censusCount} censos</li>
              <li class="list-inline-item"><i class="bi bi-clock me-1" aria-hidden="true"></i>${UI.formatDate(fm.updatedAt)}</li>
            </ul>
            <div class="d-flex flex-wrap gap-2">
              <button type="button" class="btn btn-sm btn-outline-primary" data-action="edit"><i class="bi bi-pencil me-1" aria-hidden="true"></i>Editar</button>
              ${fm.status === 'draft' ? '<button type="button" class="btn btn-sm btn-success" data-action="publish"><i class="bi bi-send-check me-1" aria-hidden="true"></i>Publicar</button>' : ''}
              <button type="button" class="btn btn-sm btn-outline-danger ms-auto" data-action="delete" aria-label="Eliminar ${UI.escape(fm.title)}"><i class="bi bi-trash" aria-hidden="true"></i></button>
            </div>
          </div>
        </article>
      </div>`).join('');
  }

  async function load() {
    grid.innerHTML = '<div class="col-12"><span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Cargando...</div>';
    try {
      forms = await Api.get('/forms');
      render();
    } catch (err) {
      grid.innerHTML = `<div class="col-12 text-danger">${UI.escape(err.message)}</div>`;
    }
  }

  function openModal(fm) {
    editing = fm || null;
    UI.resetForm(form);
    UI.showError(formError, '');
    const locked = Boolean(fm && fm.censusCount > 0);
    lockedMsg.classList.toggle('d-none', !locked);
    addFieldBtn.disabled = locked;
    document.getElementById('form-modal-title').textContent = fm ? `Editar: ${fm.title}` : 'Nuevo formulario';
    document.getElementById('f-title').value = fm ? fm.title : '';
    document.getElementById('f-description').value = fm ? fm.description : '';
    document.getElementById('f-status').value = fm ? fm.status : 'draft';
    fieldsList.innerHTML = '';
    (fm ? fm.fields : [{}]).forEach((fd) => addField(fd, locked));
    modal.show();
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    UI.showError(formError, '');
    if (!UI.validateForm(form) || submitBtn.dataset.loading === '1') return;
    const fields = readFields();
    const ids = fields.map((x) => x.fieldId);
    if (new Set(ids).size !== ids.length) {
      UI.showError(formError, 'Hay identificadores de campo repetidos. Cada campo debe tener un identificador único.');
      return;
    }
    const bad = fields.find((x) => x.type === 'select' && x.options.length < 2);
    if (bad) {
      UI.showError(formError, `El campo «${bad.label}» de tipo selección necesita al menos dos opciones.`);
      return;
    }
    const body = {
      title: document.getElementById('f-title').value.trim(),
      description: document.getElementById('f-description').value.trim(),
      status: document.getElementById('f-status').value,
    };
    if (!addFieldBtn.disabled) body.fields = fields;
    UI.setLoading(submitBtn, true, 'Guardando...');
    try {
      const res = editing ? await Api.put(`/forms/${editing.id}`, body) : await Api.post('/forms', body);
      const updated = { ...res.form, censusCount: editing ? editing.censusCount : 0 };
      const idx = forms.findIndex((x) => String(x.id) === String(updated.id));
      if (idx >= 0) forms[idx] = updated; else forms.unshift(updated);
      render();
      modal.hide();
      UI.toast(res.message);
    } catch (err) {
      UI.showError(formError, err.message);
    } finally {
      UI.setLoading(submitBtn, false);
    }
  });

  grid.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const fm = forms.find((x) => String(x.id) === btn.closest('[data-id]').dataset.id);
    if (btn.dataset.action === 'edit') openModal(fm);
    if (btn.dataset.action === 'publish') {
      const res = await UI.run(btn, () => Api.put(`/forms/${fm.id}`, { status: 'published' }), { loadingText: 'Publicando...', successMessage: 'Formulario publicado: ya puede usarse en un censo' });
      if (res) { Object.assign(fm, res.form); render(); }
    }
    if (btn.dataset.action === 'delete') {
      const ok = await UI.confirm({
        title: 'Eliminar formulario',
        message: `¿Eliminar el formulario «${fm.title}»? Se conserva el historial de los censos que ya lo usaron.`,
        confirmText: 'Eliminar',
        variant: 'danger',
      });
      if (!ok) return;
      const res = await UI.run(btn, () => Api.delete(`/forms/${fm.id}`), { loadingText: '' });
      if (res) { forms = forms.filter((x) => x !== fm); render(); }
    }
  });

  addFieldBtn.addEventListener('click', () => addField());
  document.getElementById('new-form-btn').addEventListener('click', () => openModal(null));
  load();
});
