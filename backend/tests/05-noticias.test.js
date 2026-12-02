/**
 * Pruebas de integración: canal de noticias del censo (RF-021).
 * Casos PI-49 a PI-53 del Plan de Pruebas.
 */
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { connectTestDb, disconnectTestDb, createBaseUsers, login, api } = require('./helpers');

const BASE = {
  title: 'Inicia el Censo Escolar de prueba',
  summary: 'Resumen de la noticia de prueba.',
  body: 'Contenido completo de la noticia de prueba sobre el censo escolar.',
  category: 'Censo',
  featured: true,
  attachments: [{ label: 'Guía de llenado', url: 'https://www.mep.go.cr/guia.pdf' }],
};

describe('Canal de noticias', () => {
  let jefatura;
  let director;
  let newsId;

  before(async () => {
    await connectTestDb(__filename);
    await createBaseUsers();
    jefatura = await login('jefatura');
    director = await login('director');
  });

  after(disconnectTestDb);

  it('PI-49 la Jefatura publica una noticia (POST 201) y se notifica a los usuarios', async () => {
    const res = await api(jefatura).post('/api/news').send(BASE);
    assert.equal(res.status, 201);
    assert.equal(res.body.news.status, 'published');
    assert.equal(res.body.news.attachments.length, 1);
    newsId = res.body.news.id;
    const notif = await api(director).get('/api/notifications');
    assert.ok(notif.body.items.some((n) => n.title === 'Nueva noticia publicada'));
  });

  it('PI-50 validaciones: título corto, enlace inválido y categoría inexistente → 400', async () => {
    const shortTitle = await api(jefatura).post('/api/news').send({ ...BASE, title: 'Hola' });
    assert.equal(shortTitle.status, 400);
    const badUrl = await api(jefatura).post('/api/news').send({ ...BASE, attachments: [{ label: 'Doc', url: 'ftp://x' }] });
    assert.equal(badUrl.status, 400);
    const badCat = await api(jefatura).post('/api/news').send({ ...BASE, category: 'Deportes' });
    assert.equal(badCat.status, 400);
  });

  it('PI-51 el Director lee noticias pero no ve borradores ni puede publicar (403)', async () => {
    const draft = await api(jefatura).post('/api/news').send({ ...BASE, title: 'Borrador interno de la DAE', status: 'draft' });
    assert.equal(draft.status, 201);
    const list = await api(director).get('/api/news');
    assert.equal(list.status, 200);
    assert.ok(list.body.items.every((n) => n.status === 'published'));
    const hidden = await api(director).get(`/api/news/${draft.body.news.id}`);
    assert.equal(hidden.status, 404);
    const forbidden = await api(director).post('/api/news').send(BASE);
    assert.equal(forbidden.status, 403);
  });

  it('PI-52 búsqueda por texto, filtro de fechas y paginación', async () => {
    for (let i = 1; i <= 3; i += 1) {
      await api(jefatura).post('/api/news').send({ ...BASE, title: `Recordatorio de cierre número ${i}`, featured: false });
    }
    const byText = await api(director).get('/api/news?q=recordatorio');
    assert.equal(byText.body.total, 3);
    const paged = await api(director).get('/api/news?limit=2&page=2');
    assert.equal(paged.body.page, 2);
    assert.equal(paged.body.pages, 2);
    const future = await api(director).get('/api/news?from=2100-01-01');
    assert.equal(future.body.total, 0);
    const badDate = await api(director).get('/api/news?from=no-es-fecha');
    assert.equal(badDate.status, 400);
  });

  it('PI-53 edita (PUT) y elimina (DELETE) una noticia; luego responde 404', async () => {
    const upd = await api(jefatura).put(`/api/news/${newsId}`).send({ title: 'Título actualizado de la noticia', featured: false });
    assert.equal(upd.status, 200);
    assert.equal(upd.body.news.title, 'Título actualizado de la noticia');
    const del = await api(jefatura).delete(`/api/news/${newsId}`);
    assert.equal(del.status, 200);
    const gone = await api(director).get(`/api/news/${newsId}`);
    assert.equal(gone.status, 404);
  });
});
