/**
 * Pruebas de manejo de errores y códigos HTTP. Casos PI-44 a PI-47.
 */
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { app, connectTestDb, disconnectTestDb, createBaseUsers, login, api } = require('./helpers');

describe('Manejo de errores', () => {
  let jefatura;

  before(async () => {
    await connectTestDb(__filename);
    await createBaseUsers();
    jefatura = await login('jefatura');
  });

  after(disconnectTestDb);

  it('PI-44 identificador con formato inválido → 400', async () => {
    const res = await api(jefatura).get('/api/forms/no-es-un-id');
    assert.equal(res.status, 400);
    assert.equal(res.body.message, 'Identificador inválido');
  });

  it('PI-45 recurso inexistente con id válido → 404', async () => {
    const res = await api(jefatura).get('/api/centers/64b000000000000000000000');
    assert.equal(res.status, 404);
  });

  it('PI-46 ruta desconocida → 404 en JSON', async () => {
    const res = await request(app).get('/api/no-existe');
    assert.equal(res.status, 404);
    assert.equal(res.body.message, 'Recurso no encontrado');
  });

  it('PI-47 cuerpo JSON mal formado → 400 sin exponer detalles internos', async () => {
    const res = await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{"email": ');
    assert.equal(res.status, 400);
    assert.doesNotMatch(JSON.stringify(res.body), /stack|SyntaxError/);
  });

  it('PI-48 token manipulado → 401', async () => {
    const res = await api(`${jefatura}x`).get('/api/users/me');
    assert.equal(res.status, 401);
  });
});
