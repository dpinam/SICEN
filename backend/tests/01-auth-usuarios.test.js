/**
 * Pruebas de integración: autenticación, RBAC y gestión de usuarios
 * (RF-001, RF-002, RF-019). Casos PI-01 a PI-12 del Plan de Pruebas.
 */
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { app, connectTestDb, disconnectTestDb, createBaseUsers, login, api } = require('./helpers');
const request = require('supertest');

describe('Autenticación, roles y usuarios', () => {
  let users;
  let jefatura;
  let director;

  before(async () => {
    await connectTestDb(__filename);
    users = await createBaseUsers();
    jefatura = await login('jefatura');
    director = await login('director');
  });

  after(disconnectTestDb);

  it('PI-01 GET /api/health responde 200', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
  });

  it('PI-02 login correcto devuelve token, rol y permisos', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'jefatura@sicen.test', password: 'Prueba#2026' });
    assert.equal(res.status, 200);
    assert.ok(res.body.token);
    assert.equal(res.body.user.role, 'Jefatura DAE');
    assert.ok(res.body.user.permissions.includes('users:manage'));
  });

  it('PI-03 login con contraseña incorrecta responde 401', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'jefatura@sicen.test', password: 'incorrecta1' });
    assert.equal(res.status, 401);
    assert.equal(res.body.message, 'Credenciales inválidas');
  });

  it('PI-04 el registro público ignora roleName y asigna Director de Centro', async () => {
    const res = await request(app).post('/api/auth/register').send({
      username: 'intruso', email: 'intruso@sicen.test', password: 'Clave12345', roleName: 'Jefatura DAE',
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.user.role, 'Director de Centro Educativo');
  });

  it('PI-05 rutas protegidas sin token responden 401', async () => {
    const res = await request(app).get('/api/users');
    assert.equal(res.status, 401);
  });

  it('PI-06 un rol sin permiso recibe 403 (Director → gestión de usuarios)', async () => {
    const res = await api(director).get('/api/users');
    assert.equal(res.status, 403);
  });

  it('PI-07 Jefatura crea un colaborador (POST) y rechaza duplicados (409)', async () => {
    const body = { username: 'nuevo', email: 'nuevo@sicen.test', password: 'Clave12345', roleName: 'Técnico DAE', fullName: 'Nuevo Técnico' };
    const created = await api(jefatura).post('/api/users').send(body);
    assert.equal(created.status, 201);
    assert.equal(created.body.user.role, 'Técnico DAE');
    const dup = await api(jefatura).post('/api/users').send(body);
    assert.equal(dup.status, 409);
  });

  it('PI-08 validaciones de alta: correo inválido y contraseña corta → 400', async () => {
    const bad = await api(jefatura).post('/api/users').send({ username: 'abc', email: 'no-es-correo', password: 'Clave12345', roleName: 'Técnico DAE' });
    assert.equal(bad.status, 400);
    const short = await api(jefatura).post('/api/users').send({ username: 'abcd', email: 'a@b.cr', password: '123', roleName: 'Técnico DAE' });
    assert.equal(short.status, 400);
  });

  it('PI-09 Jefatura edita un colaborador con PUT (nombre y rol)', async () => {
    const list = await api(jefatura).get('/api/users?role=Técnico DAE');
    const target = list.body.find((u) => u.username === 'nuevo');
    const res = await api(jefatura).put(`/api/users/${target.id}`).send({ fullName: 'Técnico Editado', roleName: 'Supervisor de Centro Educativo' });
    assert.equal(res.status, 200);
    assert.equal(res.body.user.fullName, 'Técnico Editado');
    assert.equal(res.body.user.role, 'Supervisor de Centro Educativo');
  });

  it('PI-10 un usuario desactivado no puede iniciar sesión y su token deja de servir', async () => {
    const token = await login('supervisor');
    const off = await api(jefatura).patch(`/api/users/${users.supervisor._id}/status`).send({ status: 'inactive' });
    assert.equal(off.status, 200);
    const relog = await request(app).post('/api/auth/login').send({ email: 'supervisor@sicen.test', password: 'Prueba#2026' });
    assert.equal(relog.status, 401);
    const me = await api(token).get('/api/users/me');
    assert.equal(me.status, 401);
    await api(jefatura).patch(`/api/users/${users.supervisor._id}/status`).send({ status: 'active' });
  });

  it('PI-11 nadie puede desactivar ni eliminar su propia cuenta (400)', async () => {
    const st = await api(jefatura).patch(`/api/users/${users.jefatura._id}/status`).send({ status: 'inactive' });
    assert.equal(st.status, 400);
    const del = await api(jefatura).delete(`/api/users/${users.jefatura._id}`);
    assert.equal(del.status, 400);
  });

  it('PI-12 Jefatura elimina un colaborador con DELETE (200) y luego responde 404', async () => {
    const list = await api(jefatura).get('/api/users');
    const target = list.body.find((u) => u.username === 'nuevo');
    const del = await api(jefatura).delete(`/api/users/${target.id}`);
    assert.equal(del.status, 200);
    const again = await api(jefatura).get(`/api/users/${target.id}`);
    assert.equal(again.status, 404);
  });

  it('PI-13 GET /api/roles lista los 4 roles con sus permisos', async () => {
    const res = await api(jefatura).get('/api/roles');
    assert.equal(res.status, 200);
    assert.equal(res.body.length, 4);
  });
});
