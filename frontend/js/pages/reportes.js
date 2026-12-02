/**
 * Reportes (RF-015, RF-016): avance por región, totales y distribuciones de
 * los datos recolectados, exportación a CSV (Excel) e impresión a PDF.
 */
Layout.init({ permission: 'reports:view' }).then(async () => {
  const censusSel = document.getElementById('r-census');
  const regionSel = document.getElementById('r-region');
  const scopeSel = document.getElementById('r-scope');
  const area = document.getElementById('report-area');
  const exportBtn = document.getElementById('export-btn');

  UI.fillSelect(regionSel, UI.REGIONS.map((r) => ({ id: r, name: r })), { placeholder: 'Todas' });

  try {
    const censuses = (await Api.get('/censuses')).filter((c) => c.status !== 'CONFIGURED');
    if (!censuses.length) {
      UI.fillSelect(censusSel, [], { placeholder: 'No hay censos con datos' });
      area.innerHTML = '<p class="text-body-secondary">Aún no hay censos abiertos o cerrados para reportar.</p>';
      exportBtn.disabled = true;
      return;
    }
    UI.fillSelect(censusSel, censuses, { labelFn: (c) => `${c.name} (${UI.STATUS[c.status][0]})` });
  } catch (err) {
    area.innerHTML = `<div class="alert alert-danger" role="alert">${UI.escape(err.message)}</div>`;
    return;
  }

  function query() {
    const p = new URLSearchParams({ censusId: censusSel.value, scope: scopeSel.value });
    if (regionSel.value) p.set('region', regionSel.value);
    return p.toString();
  }

  function kpi(label, value, icon, variant) {
    return `
      <div class="col-6 col-lg">
        <article class="card h-100 shadow-sm">
          <div class="card-body">
            <p class="small text-body-secondary mb-1"><i class="bi ${icon} me-1 text-${variant}" aria-hidden="true"></i>${label}</p>
            <p class="h3 mb-0">${value}</p>
          </div>
        </article>
      </div>`;
  }

  function fieldSummary(f) {
    if (f.type === 'number') {
      return `<tr><th scope="row" class="fw-normal">${UI.escape(f.label)}</th><td>${f.responses}</td><td class="fw-semibold">${f.sum.toLocaleString('es-CR')}</td><td>${f.avg.toLocaleString('es-CR')}</td><td>${f.min ?? '—'} / ${f.max ?? '—'}</td></tr>`;
    }
    if (f.distribution) {
      const parts = Object.entries(f.distribution).map(([k, v]) => `${UI.escape(k)}: <strong>${v}</strong>`).join(' · ');
      return `<tr><th scope="row" class="fw-normal">${UI.escape(f.label)}</th><td>${f.responses}</td><td colspan="3">${parts}</td></tr>`;
    }
    return `<tr><th scope="row" class="fw-normal">${UI.escape(f.label)}</th><td>${f.responses}</td><td colspan="3" class="text-body-secondary">Respuesta abierta</td></tr>`;
  }

  async function load() {
    if (!censusSel.value) return;
    area.innerHTML = '<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Generando reporte...';
    try {
      const r = await Api.get(`/reports?${query()}`);
      const c = r.counts;
      area.innerHTML = `
        <section aria-labelledby="report-title" class="mb-4">
          <div class="d-flex flex-column flex-md-row justify-content-between gap-2 mb-3">
            <h2 class="h4 card-title-accent mb-0" id="report-title">${UI.escape(r.census.name)}</h2>
            <span class="small text-body-secondary">${r.region ? `Región: ${UI.escape(r.region)} · ` : ''}Generado el ${UI.formatDate(r.generatedAt, true)}</span>
          </div>
          <div class="row g-3 mb-3">
            ${kpi('Centros', c.centers, 'bi-building', 'primary')}
            ${kpi('Sin enviar', c.pending + c.draft, 'bi-hourglass', 'secondary')}
            ${kpi('Por validar', c.submitted, 'bi-send', 'primary')}
            ${kpi('Aceptados', c.accepted, 'bi-patch-check', 'success')}
            ${kpi('Devueltos', c.returned, 'bi-arrow-return-left', 'danger')}
          </div>
          <div class="progress progress-lg" role="progressbar" aria-label="Porcentaje de centros que enviaron" aria-valuenow="${r.completion}" aria-valuemin="0" aria-valuemax="100">
            <div class="progress-bar ${UI.pctClass(r.completion)}">${r.completion}% de avance</div>
          </div>
        </section>
        <div class="row g-4">
          <section class="col-12 col-xl-5" aria-labelledby="regions-title">
            <article class="card shadow-sm h-100"><div class="card-body">
              <h3 class="h5 card-title-accent" id="regions-title">Avance por dirección regional</h3>
              <div class="table-responsive"><table class="table table-sm align-middle mb-0">
                <thead><tr><th scope="col">Región</th><th scope="col">Centros</th><th scope="col">Enviados</th><th scope="col">Aceptados</th><th scope="col">Avance</th></tr></thead>
                <tbody>${r.regions.map((g) => {
    const pct = g.centers ? Math.round((g.submitted / g.centers) * 100) : 0;
    return `<tr><th scope="row" class="fw-normal">${UI.escape(g.region)}</th><td>${g.centers}</td><td>${g.submitted}</td><td>${g.accepted}</td><td>${pct}%</td></tr>`;
  }).join('') || '<tr><td colspan="5" class="text-body-secondary">Sin centros</td></tr>'}</tbody>
              </table></div>
            </div></article>
          </section>
          <section class="col-12 col-xl-7" aria-labelledby="fields-title">
            <article class="card shadow-sm h-100"><div class="card-body">
              <h3 class="h5 card-title-accent" id="fields-title">Datos consolidados <span class="small text-body-secondary fw-normal">(${r.scope === 'all' ? 'todos los enviados' : 'solo aceptados'})</span></h3>
              <div class="table-responsive"><table class="table table-sm align-middle mb-0">
                <thead><tr><th scope="col">Campo</th><th scope="col">Respuestas</th><th scope="col">Total</th><th scope="col">Promedio</th><th scope="col">Mín / Máx</th></tr></thead>
                <tbody>${r.fields.map(fieldSummary).join('')}</tbody>
              </table></div>
            </div></article>
          </section>
          <section class="col-12" aria-labelledby="centers-title">
            <article class="card shadow-sm"><div class="card-body">
              <h3 class="h5 card-title-accent" id="centers-title">Detalle por centro educativo</h3>
              <div class="table-responsive"><table class="table table-sm table-striped align-middle mb-0">
                <thead><tr><th scope="col">Código</th><th scope="col">Centro</th><th scope="col">Región</th><th scope="col">Estado</th><th scope="col">Fecha de envío</th></tr></thead>
                <tbody>${r.rows.map((row) => `<tr><td>${UI.escape(row.center.code)}</td><td>${UI.escape(row.center.name)}</td><td>${UI.escape(row.center.region)}</td><td>${UI.badge(row.status)}</td><td>${UI.formatDate(row.submittedAt)}</td></tr>`).join('')}</tbody>
              </table></div>
            </div></article>
          </section>
        </div>`;
    } catch (err) {
      area.innerHTML = `<div class="alert alert-danger" role="alert">${UI.escape(err.message)}</div>`;
    }
  }

  exportBtn.addEventListener('click', () => UI.run(exportBtn, () => Api.download(`/reports/export?${query()}`, 'reporte-sicen.csv'), {
    loadingText: 'Generando...', successMessage: 'Reporte descargado (abre en Excel)',
  }));
  document.getElementById('print-btn').addEventListener('click', () => window.print());
  [censusSel, regionSel, scopeSel].forEach((el) => el.addEventListener('change', load));
  document.getElementById('report-filter').addEventListener('submit', (e) => { e.preventDefault(); load(); });
  load();
});
