/**
 * Pruebas de integración: centros educativos, asignación de técnicos,
 * formularios censales y ciclo de vida del censo
 * (RF-003 a RF-009, RF-020). Casos PI-14 a PI-27 del Plan de Pruebas.
 */
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { connectTestDb, disconnectTestDb, createBaseUsers, login, api } = require('./helpers');

const FIELDS = [
  { fieldId: 'matricula_total', label: 'Matrícula total', type: 'number', required: true, min: 0 },
  { fieldId: 'internet', label: 'Internet', type: 'select', required: true, options: ['Sí', 'No'] },
];

describe('Centros, asignaciones, formularios y censos', () => {
  let users;
  let jefatura;
  let tecnico;
  let centerId;
  let formId;
  let censusId;

  before(async () => {
    await connectTestDb(__filename);
    users = await createBaseUsers();
    jefatura = await login('jefatura');
    tecnico = await login('tecnico');
  });

  after(disconnectTestDb);

  it('PI-14 crea un centro educativo con director (POST 201) y valida el código (400)', async () => {
    const bad = await api(jefatura).post('/api/centers').send({ code: 'x', name: 'Escuela', region: 'Cartago' });
    assert.equal(bad.status, 400);
    const res = await api(jefatura).post('/api/centers').send({
      code: 'ca-0001', name: 'Escuela de Prueba', region: 'Cartago', directorId: String(users.director._id),
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.center.code, 'CA-0001');
    assert.equal(res.body.center.director.username, 'director');
    centerId = res.body.center.id;
  });

  it('PI-15 un director no puede dirigir dos centros (409) y el código es único (409)', async () => {
    const dupDirector = await api(jefatura).post('/api/centers').send({
      code: 'CA-0002', name: 'Otra escuela', region: 'Cartago', directorId: String(users.director._id),
    });
    assert.equal(dupDirector.status, 409);
    const dupCode = await api(jefatura).post('/api/centers').send({ code: 'CA-0001', name: 'Repetida', region: 'Cartago' });
    assert.equal(dupCode.status, 409);
  });

  it('PI-16 edita un centro con PUT', async () => {
    const res = await api(jefatura).put(`/api/centers/${centerId}`).send({ name: 'Escuela de Prueba Editada', circuit: '05' });
    assert.equal(res.status, 200);
    assert.equal(res.body.center.name, 'Escuela de Prueba Editada');
  });

  it('PI-17 asigna un técnico a un centro y reasigna sin duplicar la asignación activa', async () => {
    const notTech = await api(jefatura).post('/api/assignments').send({ technicianId: String(users.director._id), centerId });
    assert.equal(notTech.status, 400);
    const a1 = await api(jefatura).post('/api/assignments').send({ technicianId: String(users.tecnico2._id), centerId });
    assert.equal(a1.status, 201);
    const a2 = await api(jefatura).post('/api/assignments').send({ technicianId: String(users.tecnico._id), centerId });
    assert.equal(a2.status, 201);
    const list = await api(jefatura).get('/api/assignments');
    const forCenter = list.body.filter((a) => a.center.id === centerId);
    assert.equal(forCenter.length, 1);
    assert.equal(forCenter[0].technician.username, 'tecnico');
  });

  it('PI-18 formulario inválido: sin campos o selección sin opciones → 400', async () => {
    const noFields = await api(jefatura).post('/api/forms').send({ title: 'Vacío', fields: [] });
    assert.equal(noFields.status, 400);
    const noOptions = await api(jefatura).post('/api/forms').send({
      title: 'Malo', fields: [{ fieldId: 'opcion', label: 'Opción', type: 'select', options: [] }],
    });
    assert.equal(noOptions.status, 400);
  });

  it('PI-19 crea (POST), consulta (GET) y edita (PUT) un formulario', async () => {
    const created = await api(jefatura).post('/api/forms').send({ title: 'Formulario de prueba', fields: FIELDS });
    assert.equal(created.status, 201);
    assert.equal(created.body.form.status, 'draft');
    formId = created.body.form.id;
    const got = await api(jefatura).get(`/api/forms/${formId}`);
    assert.equal(got.status, 200);
    assert.equal(got.body.fields.length, 2);
    const upd = await api(jefatura).put(`/api/forms/${formId}`).send({ description: 'Editado', status: 'published' });
    assert.equal(upd.status, 200);
    assert.equal(upd.body.form.status, 'published');
  });

  it('PI-20 un técnico no puede administrar formularios (403)', async () => {
    const res = await api(tecnico).post('/api/forms').send({ title: 'No permitido', fields: FIELDS });
    assert.equal(res.status, 403);
  });

  it('PI-21 censo: fecha de cierre anterior a la de inicio → 400; formulario en borrador → 400', async () => {
    const badDates = await api(jefatura).post('/api/censuses').send({
      name: 'Censo malo', year: 2027, formId, startDate: '2027-02-10', endDate: '2027-02-01',
    });
    assert.equal(badDates.status, 400);
    const draft = await api(jefatura).post('/api/forms').send({ title: 'Borrador', fields: FIELDS });
    const withDraft = await api(jefatura).post('/api/censuses').send({
      name: 'Censo con borrador', year: 2027, formId: draft.body.form.id, startDate: '2027-02-01', endDate: '2027-03-01',
    });
    assert.equal(withDraft.status, 400);
  });

  it('PI-22 configura un censo (RF-006) y lo edita mientras está CONFIGURED', async () => {
    const res = await api(jefatura).post('/api/censuses').send({
      name: 'Censo 2027', year: 2027, formId, startDate: '2027-02-01', endDate: '2027-03-31',
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.census.status, 'CONFIGURED');
    censusId = res.body.census.id;
    const upd = await api(jefatura).put(`/api/censuses/${censusId}`).send({ name: 'Censo Escolar 2027' });
    assert.equal(upd.status, 200);
  });

  it('PI-23 abrir (RF-007), pausar (RF-008) y reabrir el censo', async () => {
    assert.equal((await api(jefatura).patch(`/api/censuses/${censusId}/open`)).body.census.status, 'OPEN');
    assert.equal((await api(jefatura).patch(`/api/censuses/${censusId}/pause`)).body.census.status, 'PAUSED');
    assert.equal((await api(jefatura).patch(`/api/censuses/${censusId}/open`)).body.census.status, 'OPEN');
  });

  it('PI-24 al abrir el censo se notifica al director del centro (RF-017)', async () => {
    const director = await login('director');
    const res = await api(director).get('/api/notifications');
    assert.equal(res.status, 200);
    assert.ok(res.body.items.some((n) => n.title.includes('Censo abierto')));
  });

  it('PI-25 no se edita un censo abierto ni los campos de su formulario (409)', async () => {
    const upd = await api(jefatura).put(`/api/censuses/${censusId}`).send({ name: 'Otro nombre' });
    assert.equal(upd.status, 409);
    const formUpd = await api(jefatura).put(`/api/forms/${formId}`).send({ fields: FIELDS.slice(0, 1) });
    assert.equal(formUpd.status, 409);
  });

  it('PI-26 cerrar el censo (RF-009) y transición inválida CLOSED → OPEN (409)', async () => {
    const close = await api(jefatura).patch(`/api/censuses/${censusId}/close`);
    assert.equal(close.body.census.status, 'CLOSED');
    const reopen = await api(jefatura).patch(`/api/censuses/${censusId}/open`);
    assert.equal(reopen.status, 409);
  });

  it('PI-27 borrado lógico del formulario (RF-005) y eliminación de centro (DELETE)', async () => {
    const delForm = await api(jefatura).delete(`/api/forms/${formId}`);
    assert.equal(delForm.status, 200);
    const gone = await api(jefatura).get(`/api/forms/${formId}`);
    assert.equal(gone.status, 404);
    const extra = await api(jefatura).post('/api/centers').send({ code: 'SJ-9999', name: 'Centro temporal', region: 'San José' });
    const delCenter = await api(jefatura).delete(`/api/centers/${extra.body.center.id}`);
    assert.equal(delCenter.status, 200);
  });
});
