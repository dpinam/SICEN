/**
 * Canal de noticias (RF-021): noticias destacadas, búsqueda por texto, fecha
 * y categoría, lectura completa con documentos adjuntos y, para la Jefatura,
 * publicación, edición y eliminación sin recargar la página.
 */
const NewsUI = {
  dateLong(value) {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('es-CR', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC' });
  },
  categoryIcon: { Censo: 'bi-clipboard-data', Circular: 'bi-file-earmark-text', 'Capacitación': 'bi-mortarboard', Aviso: 'bi-megaphone' },
  paragraphs(text) {
    return String(text || '').split(/\n\s*\n/).map((p) => `<p>${UI.escape(p.trim()).replace(/\n/g, '<br />')}</p>`).join('');
  },
};

Layout.init().then(async (user) => {
  const canManage = Session.hasPermission(user, 'news:manage');
  const featuredGrid = document.getElementById('featured-grid');
  const list = document.getElementById('news-list');
  const count = document.getElementById('news-count');
  const pagesEl = document.getElementById('news-pages');
  const f = {
    q: document.getElementById('f-q'),
    category: document.getElementById('f-category'),
    from: document.getElementById('f-from'),
    to: document.getElementById('f-to'),
  };
  const readModal = new bootstrap.Modal(document.getElementById('read-modal'));
  const editModal = new bootstrap.Modal(document.getElementById('edit-modal'));
  const form = document.getElementById('edit-form');
  const formError = document.getElementById('edit-error');
  const submitBtn = document.getElementById('edit-submit');
  const docList = document.getElementById('doc-list');
  const e = {
    title: document.getElementById('n-title'),
    category: document.getElementById('n-category'),
    status: document.getElementById('n-status'),
    date: document.getElementById('n-date'),
    featured: document.getElementById('n-featured'),
    summary: document.getElementById('n-summary'),
    body: document.getElementById('n-body'),
  };
  const PAGE_SIZE = 6;
  let page = 1;
  let cache = {};
  let editing = null;
  let timer = null;

  document.getElementById('new-news-btn').classList.toggle('d-none', !canManage);

  function featuredCard(n) {
    return `
      <div class="col">
        <article class="news-card h-100 d-flex flex-column">
          <div class="news-card-top"><i class="bi ${NewsUI.categoryIcon[n.category] || 'bi-newspaper'}" aria-hidden="true"></i><span>${UI.escape(n.category)}</span></div>
          <div class="p-3 d-flex flex-column flex-grow-1">
            <p class="news-date mb-2">${NewsUI.dateLong(n.publishedAt)}</p>
            <h3 class="h6 news-title flex-grow-1">${UI.escape(n.title)}</h3>
            <div><button type="button" class="btn btn-gold btn-sm rounded-pill mt-2" data-read="${n.id}">Ir a la noticia <i class="bi bi-chevron-right" aria-hidden="true"></i></button></div>
          </div>
        </article>
      </div>`;
  }

  function listItem(n) {
    const draft = n.status !== 'published';
    return `
      <article class="card shadow-sm news-row">
        <div class="card-body d-flex flex-column flex-md-row gap-3">
          <div class="news-row-icon d-none d-md-flex" aria-hidden="true"><i class="bi ${NewsUI.categoryIcon[n.category] || 'bi-newspaper'}"></i></div>
          <div class="flex-grow-1 min-w-0">
            <p class="news-date mb-1">${NewsUI.dateLong(n.publishedAt)} · <span class="role-chip">${UI.escape(n.category)}</span>
              ${draft ? '<span class="badge text-bg-secondary ms-1">Borrador</span>' : ''}${n.featured ? '<span class="badge text-bg-warning ms-1">Destacada</span>' : ''}</p>
            <h3 class="h5 news-title mb-1">${UI.escape(n.title)}</h3>
            <p class="mb-2 text-body-secondary">${UI.escape(n.summary)}</p>
            <div class="d-flex flex-wrap gap-2">
              <button type="button" class="btn btn-gold btn-sm rounded-pill" data-read="${n.id}">Ir a la noticia <i class="bi bi-chevron-right" aria-hidden="true"></i></button>
              ${n.attachments.length ? `<span class="small text-body-secondary align-self-center"><i class="bi bi-paperclip" aria-hidden="true"></i> ${n.attachments.length} documento${n.attachments.length > 1 ? 's' : ''}</span>` : ''}
              ${canManage ? `
              <span class="ms-md-auto d-flex gap-2">
                <button type="button" class="btn btn-sm btn-outline-primary" data-edit="${n.id}"><i class="bi bi-pencil me-1" aria-hidden="true"></i>Editar</button>
                <button type="button" class="btn btn-sm btn-outline-danger" data-delete="${n.id}" aria-label="Eliminar ${UI.escape(n.title)}"><i class="bi bi-trash" aria-hidden="true"></i></button>
              </span>` : ''}
            </div>
          </div>
        </div>
      </article>`;
  }

  async function loadFeatured() {
    try {
      const data = await Api.get('/news?featured=true&limit=4');
      data.items.forEach((n) => { cache[n.id] = n; });
      featuredGrid.innerHTML = data.items.length
        ? data.items.map(featuredCard).join('')
        : '<div class="col-12"><p class="text-white-50 mb-0">Aún no hay noticias destacadas.</p></div>';
    } catch (err) {
      featuredGrid.innerHTML = `<div class="col-12"><p class="text-white mb-0">${UI.escape(err.message)}</p></div>`;
    }
  }

  function query() {
    const p = new URLSearchParams({ page, limit: PAGE_SIZE });
    if (f.q.value.trim()) p.set('q', f.q.value.trim());
    if (f.category.value) p.set('category', f.category.value);
    if (f.from.value) p.set('from', f.from.value);
    if (f.to.value) p.set('to', f.to.value);
    if (canManage) p.set('status', 'all');
    return p.toString();
  }

  async function loadList() {
    list.innerHTML = '<p class="text-center py-4"><span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Cargando...</p>';
    try {
      const data = await Api.get(`/news?${query()}`);
      data.items.forEach((n) => { cache[n.id] = n; });
      const shown = data.items.length ? (data.page - 1) * PAGE_SIZE + data.items.length : 0;
      count.textContent = `Mostrando ${shown} de ${data.total} noticia${data.total === 1 ? '' : 's'}`;
      list.innerHTML = data.items.length ? data.items.map(listItem).join('')
        : '<p class="text-center text-body-secondary py-4 mb-0">No hay noticias que coincidan con la búsqueda.</p>';
      renderPages(data.page, data.pages);
    } catch (err) {
      count.textContent = '';
      list.innerHTML = `<div class="alert alert-danger" role="alert">${UI.escape(err.message)}</div>`;
    }
  }

  function renderPages(current, pages) {
    if (pages <= 1) { pagesEl.innerHTML = ''; return; }
    const item = (p, label, disabled, active) => `<li class="page-item ${disabled ? 'disabled' : ''} ${active ? 'active' : ''}">
      <button type="button" class="page-link" data-page="${p}" ${disabled ? 'disabled' : ''} ${active ? 'aria-current="page"' : ''}>${label}</button></li>`;
    let html = item(current - 1, 'Anterior', current === 1, false);
    for (let p = 1; p <= pages; p += 1) html += item(p, p, false, p === current);
    html += item(current + 1, 'Siguiente', current === pages, false);
    pagesEl.innerHTML = html;
  }

  async function openNews(id) {
    let n = cache[id];
    try {
      n = await Api.get(`/news/${id}`);
    } catch (err) {
      if (!n) { UI.toast(err.message, 'danger'); return; }
    }
    document.getElementById('read-meta').textContent = `${NewsUI.dateLong(n.publishedAt)} · ${n.category}${n.author ? ` · ${n.author}` : ''}`;
    document.getElementById('read-title').textContent = n.title;
    document.getElementById('read-summary').textContent = n.summary;
    document.getElementById('read-body').innerHTML = NewsUI.paragraphs(n.body);
    document.getElementById('read-docs').innerHTML = n.attachments.map((a) => `
      <a class="btn btn-primary rounded-pill btn-sm" href="${UI.escape(a.url)}" target="_blank" rel="noopener noreferrer">
        ${UI.escape(a.label)} <i class="bi bi-file-earmark-arrow-down ms-1" aria-hidden="true"></i><span class="visually-hidden"> (se abre en otra pestaña)</span>
      </a>`).join('');
    readModal.show();
  }

  function addDoc(doc = {}) {
    if (docList.children.length >= 5) { UI.toast('Una noticia admite como máximo 5 documentos.', 'warning'); return; }
    const n = docList.children.length + Date.now();
    const row = document.createElement('div');
    row.className = 'row g-2 align-items-end doc-row';
    row.innerHTML = `
      <div class="col-12 col-md-5"><label class="form-label small mb-1" for="dl-${n}">Nombre del documento</label>
        <input class="form-control form-control-sm" id="dl-${n}" data-k="label" required maxlength="120" value="${UI.escape(doc.label || '')}" />
        <div class="invalid-feedback">Indique el nombre.</div></div>
      <div class="col-10 col-md-6"><label class="form-label small mb-1" for="du-${n}">Enlace (https://...)</label>
        <input type="url" class="form-control form-control-sm" id="du-${n}" data-k="url" required pattern="https?://.+" value="${UI.escape(doc.url || '')}" />
        <div class="invalid-feedback">Debe comenzar con http:// o https://</div></div>
      <div class="col-2 col-md-1 text-end"><button type="button" class="btn btn-sm btn-outline-danger" data-remove-doc aria-label="Quitar documento"><i class="bi bi-trash" aria-hidden="true"></i></button></div>`;
    docList.appendChild(row);
  }

  function openEditor(n) {
    editing = n || null;
    UI.resetForm(form);
    UI.showError(formError, '');
    document.getElementById('edit-title').textContent = n ? 'Editar noticia' : 'Nueva noticia';
    e.title.value = n ? n.title : '';
    e.category.value = n ? n.category : 'Censo';
    e.status.value = n ? n.status : 'published';
    e.date.value = UI.toInputDate(n ? n.publishedAt : new Date());
    e.featured.checked = n ? n.featured : true;
    e.summary.value = n ? n.summary : '';
    e.body.value = n ? n.body : '';
    docList.innerHTML = '';
    (n ? n.attachments : []).forEach(addDoc);
    editModal.show();
  }

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    UI.showError(formError, '');
    if (!UI.validateForm(form) || submitBtn.dataset.loading === '1') return;
    const body = {
      title: e.title.value.trim(),
      category: e.category.value,
      status: e.status.value,
      publishedAt: e.date.value,
      featured: e.featured.checked,
      summary: e.summary.value.trim(),
      body: e.body.value.trim(),
      attachments: [...docList.querySelectorAll('.doc-row')].map((r) => ({
        label: r.querySelector('[data-k="label"]').value.trim(),
        url: r.querySelector('[data-k="url"]').value.trim(),
      })),
    };
    UI.setLoading(submitBtn, true, 'Guardando...');
    try {
      const res = editing ? await Api.put(`/news/${editing.id}`, body) : await Api.post('/news', body);
      editModal.hide();
      UI.toast(res.message);
      page = editing ? page : 1;
      await Promise.all([loadFeatured(), loadList()]);
      Layout.refreshUnread();
    } catch (err) {
      UI.showError(formError, err.message);
    } finally {
      UI.setLoading(submitBtn, false);
    }
  });

  document.addEventListener('click', async (ev) => {
    const read = ev.target.closest('[data-read]');
    if (read) { openNews(read.dataset.read); return; }
    const edit = ev.target.closest('[data-edit]');
    if (edit) { openEditor(cache[edit.dataset.edit]); return; }
    const pageBtn = ev.target.closest('[data-page]');
    if (pageBtn && !pageBtn.disabled) { page = Number(pageBtn.dataset.page); loadList(); document.getElementById('all-title').scrollIntoView({ behavior: 'smooth' }); return; }
    const remove = ev.target.closest('[data-remove-doc]');
    if (remove) { remove.closest('.doc-row').remove(); return; }
    const del = ev.target.closest('[data-delete]');
    if (del) {
      const n = cache[del.dataset.delete];
      const ok = await UI.confirm({ title: 'Eliminar noticia', message: `¿Eliminar la noticia «${n.title}»? Esta acción no se puede deshacer.`, confirmText: 'Eliminar', variant: 'danger' });
      if (!ok) return;
      const res = await UI.run(del, () => Api.delete(`/news/${n.id}`), { loadingText: '' });
      if (res) await Promise.all([loadFeatured(), loadList()]);
    }
  });

  document.getElementById('add-doc-btn').addEventListener('click', () => addDoc());
  document.getElementById('new-news-btn').addEventListener('click', () => openEditor(null));
  document.getElementById('news-filter').addEventListener('submit', (ev) => ev.preventDefault());
  f.q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => { page = 1; loadList(); }, 300); });
  [f.category, f.from, f.to].forEach((el) => el.addEventListener('change', () => { page = 1; loadList(); }));
  document.getElementById('f-clear').addEventListener('click', () => {
    Object.values(f).forEach((el) => { el.value = ''; });
    page = 1;
    loadList();
  });

  await Promise.all([loadFeatured(), loadList()]);
  const fromHash = window.location.hash.slice(1);
  if (/^[a-f0-9]{24}$/.test(fromHash)) openNews(fromHash);
});
