/**
 * Auditoría (RF-018): historial paginado de operaciones con filtros.
 */
Layout.init({ permission: 'audit:view' }).then(() => {
  const tbody = document.getElementById('audit-body');
  const total = document.getElementById('audit-total');
  const info = document.getElementById('audit-page-info');
  const prev = document.getElementById('audit-prev');
  const next = document.getElementById('audit-next');
  const filters = {
    action: document.getElementById('ad-action'),
    resourceType: document.getElementById('ad-resource'),
    from: document.getElementById('ad-from'),
    to: document.getElementById('ad-to'),
  };
  const ACTION_LABEL = {
    LOGIN: 'Inicio de sesión', CREATE: 'Creación', UPDATE: 'Modificación', DELETE: 'Eliminación', STATUS_CHANGE: 'Cambio de estado',
    SUBMIT: 'Envío', ACCEPT: 'Aceptación', RETURN: 'Devolución', ASSIGN: 'Asignación', UNASSIGN: 'Fin de asignación',
  };
  let page = 1;
  let pages = 1;

  function details(d) {
    const entries = Object.entries(d || {});
    if (!entries.length) return '—';
    return entries.map(([k, v]) => `<span class="text-body-secondary">${UI.escape(k)}:</span> ${UI.escape(typeof v === 'object' ? JSON.stringify(v) : v)}`).join('<br />');
  }

  async function load() {
    UI.loadingRow(tbody, 6);
    const p = new URLSearchParams({ page, limit: 20 });
    Object.entries(filters).forEach(([k, el]) => { if (el.value) p.set(k, el.value); });
    try {
      const data = await Api.get(`/audit-logs?${p}`);
      pages = data.pages;
      total.textContent = data.total;
      info.textContent = `Página ${data.page} de ${data.pages}`;
      prev.disabled = data.page <= 1;
      next.disabled = data.page >= data.pages;
      if (!data.items.length) {
        UI.emptyRow(tbody, 6, 'No hay operaciones con esos filtros.');
        return;
      }
      tbody.innerHTML = data.items.map((a) => `
        <tr>
          <td class="small text-nowrap">${UI.formatDate(a.timestamp, true)}</td>
          <td>${a.user ? UI.escape(UI.personName(a.user)) : '<span class="text-body-secondary">—</span>'}</td>
          <td><span class="badge text-bg-light border">${UI.escape(ACTION_LABEL[a.action] || a.action)}</span></td>
          <td>${UI.escape(a.resourceType || '—')}</td>
          <td class="small text-break">${details(a.details)}</td>
          <td class="small">${UI.escape(a.ip || '—')}</td>
        </tr>`).join('');
    } catch (err) {
      UI.emptyRow(tbody, 6, err.message);
    }
  }

  Object.values(filters).forEach((el) => el.addEventListener('change', () => { page = 1; load(); }));
  document.getElementById('audit-filter').addEventListener('submit', (e) => e.preventDefault());
  prev.addEventListener('click', () => { if (page > 1) { page -= 1; load(); } });
  next.addEventListener('click', () => { if (page < pages) { page += 1; load(); } });
  load();
});
