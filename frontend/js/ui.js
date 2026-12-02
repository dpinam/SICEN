/**
 * Componentes de interfaz reutilizables (Bootstrap 5):
 * avisos (toasts), confirmaciones en ventana modal, estados de carga de
 * botones, formato de fechas, insignias de estado y validación de formularios.
 * Reemplazan por completo el uso de alert() y confirm() del navegador.
 */
const UI = {
  escape(value) {
    const div = document.createElement('div');
    div.textContent = value === null || value === undefined ? '' : String(value);
    return div.innerHTML;
  },

  initials(name) {
    if (!name) return '?';
    return String(name)
      .trim()
      .split(/\s+/)
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || '?';
  },

  formatDate(value, withTime = false) {
    if (!value) return '—';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleString('es-CR', withTime
      ? { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }
      : { year: 'numeric', month: 'short', day: 'numeric' });
  },

  /** Fecha para <input type="date"> (AAAA-MM-DD). */
  toInputDate(value) {
    if (!value) return '';
    return new Date(value).toISOString().slice(0, 10);
  },

  pctClass(value) {
    const v = Math.max(0, Math.min(100, Math.round((Number(value) || 0) / 5) * 5));
    return `pct-${v}`;
  },

  STATUS: {
    active: ['Activo', 'text-bg-success'],
    inactive: ['Inactivo', 'text-bg-secondary'],
    draft: ['Borrador', 'text-bg-secondary'],
    published: ['Publicado', 'text-bg-success'],
    archived: ['Archivado', 'text-bg-dark'],
    CONFIGURED: ['Configurado', 'text-bg-secondary'],
    OPEN: ['Abierto', 'text-bg-success'],
    PAUSED: ['Pausado', 'text-bg-warning'],
    CLOSED: ['Cerrado', 'text-bg-dark'],
    pending: ['Sin enviar', 'text-bg-light border'],
    submitted: ['Enviado', 'text-bg-primary'],
    accepted: ['Aceptado', 'text-bg-success'],
    returned: ['Devuelto', 'text-bg-danger'],
  },

  badge(status) {
    const [label, cls] = this.STATUS[status] || [status, 'text-bg-secondary'];
    return `<span class="badge rounded-pill ${cls}">${this.escape(label)}</span>`;
  },

  /** Aviso no bloqueante. type: success | danger | warning | info */
  toast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const icons = { success: 'bi-check-circle-fill', danger: 'bi-exclamation-octagon-fill', warning: 'bi-exclamation-triangle-fill', info: 'bi-info-circle-fill' };
    const el = document.createElement('div');
    el.className = `toast align-items-center text-bg-${type} border-0`;
    el.setAttribute('role', type === 'danger' ? 'alert' : 'status');
    el.setAttribute('aria-live', type === 'danger' ? 'assertive' : 'polite');
    el.setAttribute('aria-atomic', 'true');
    el.innerHTML = `
      <div class="d-flex">
        <div class="toast-body"><i class="bi ${icons[type] || icons.info} me-2" aria-hidden="true"></i>${this.escape(message)}</div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Cerrar"></button>
      </div>`;
    container.appendChild(el);
    const t = new bootstrap.Toast(el, { delay: type === 'danger' ? 7000 : 4000 });
    el.addEventListener('hidden.bs.toast', () => el.remove());
    t.show();
  },

  /** Confirmación en ventana modal. Devuelve una promesa con true/false. */
  confirm({ title = 'Confirmar', message = '¿Desea continuar?', confirmText = 'Confirmar', variant = 'primary' } = {}) {
    return new Promise((resolve) => {
      const wrapper = document.createElement('div');
      wrapper.innerHTML = `
        <div class="modal fade" tabindex="-1" aria-labelledby="confirm-title" aria-hidden="true">
          <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
              <div class="modal-header">
                <h2 class="modal-title fs-5" id="confirm-title">${this.escape(title)}</h2>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar"></button>
              </div>
              <div class="modal-body"><p class="mb-0">${this.escape(message)}</p></div>
              <div class="modal-footer">
                <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Cancelar</button>
                <button type="button" class="btn btn-${variant}" data-confirm>${this.escape(confirmText)}</button>
              </div>
            </div>
          </div>
        </div>`;
      const modalEl = wrapper.firstElementChild;
      document.body.appendChild(modalEl);
      const modal = new bootstrap.Modal(modalEl);
      let accepted = false;
      modalEl.querySelector('[data-confirm]').addEventListener('click', () => {
        accepted = true;
        modal.hide();
      });
      modalEl.addEventListener('hidden.bs.modal', () => {
        modalEl.remove();
        resolve(accepted);
      });
      modal.show();
    });
  },

  /** Deshabilita un botón y muestra un indicador mientras se procesa (evita doble envío). */
  setLoading(button, loading, text = 'Procesando...') {
    if (!button) return;
    if (loading) {
      if (button.dataset.loading === '1') return;
      button.dataset.loading = '1';
      button.dataset.originalHtml = button.innerHTML;
      button.disabled = true;
      button.innerHTML = `<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span><span role="status">${this.escape(text)}</span>`;
    } else {
      button.disabled = false;
      button.dataset.loading = '0';
      if (button.dataset.originalHtml) button.innerHTML = button.dataset.originalHtml;
    }
  },

  /**
   * Ejecuta una acción asíncrona con el botón en estado de carga y muestra el
   * resultado con un aviso. Devuelve el resultado o null si hubo error.
   */
  async run(button, action, { loadingText, successMessage } = {}) {
    if (button && button.dataset.loading === '1') return null;
    this.setLoading(button, true, loadingText);
    try {
      const result = await action();
      const msg = successMessage || (result && result.message);
      if (msg) this.toast(msg, 'success');
      return result || true;
    } catch (err) {
      this.toast(err.message || 'Ocurrió un error inesperado', 'danger');
      return null;
    } finally {
      this.setLoading(button, false);
    }
  },

  /** Mensaje de error dentro de un formulario o modal (región aria-live). */
  showError(el, message) {
    if (!el) return;
    el.textContent = message || '';
    el.classList.toggle('d-none', !message);
  },

  /** Validación nativa HTML5 con estilos de Bootstrap. */
  validateForm(form) {
    form.classList.add('was-validated');
    return form.checkValidity();
  },

  resetForm(form) {
    form.reset();
    form.classList.remove('was-validated');
    form.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
  },

  emptyRow(tbody, colspan, message) {
    tbody.innerHTML = `<tr><td colspan="${colspan}" class="text-center text-body-secondary py-4">${this.escape(message)}</td></tr>`;
  },

  loadingRow(tbody, colspan) {
    tbody.innerHTML = `<tr><td colspan="${colspan}" class="text-center py-4"><span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Cargando...</td></tr>`;
  },

  /** Direcciones regionales de educación del MEP. */
  REGIONS: [
    'Aguirre', 'Alajuela', 'Cañas', 'Cartago', 'Coto', 'Desamparados', 'Grande de Térraba', 'Guápiles',
    'Heredia', 'Liberia', 'Limón', 'Los Santos', 'Nicoya', 'Norte-Norte', 'Occidente', 'Peninsular',
    'Pérez Zeledón', 'Puntarenas', 'Puriscal', 'San Carlos', 'San José Central', 'San José Norte',
    'San José Oeste', 'Santa Cruz', 'Sarapiquí', 'Sulá', 'Turrialba',
  ],

  /** Nombre visible de una persona (nombre completo o usuario). */
  personName(p) {
    if (!p) return '—';
    return p.fullName || p.username || '—';
  },

  fillSelect(select, items, { valueKey = 'id', labelFn, placeholder } = {}) {
    select.innerHTML = (placeholder ? `<option value="">${this.escape(placeholder)}</option>` : '')
      + items.map((i) => `<option value="${this.escape(i[valueKey])}">${this.escape(labelFn ? labelFn(i) : i.name)}</option>`).join('');
  },
};
