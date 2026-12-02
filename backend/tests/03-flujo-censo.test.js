/**
 * Pruebas de integración del flujo principal del censo:
 * llenar y enviar (RF-010, RF-011), validar, aceptar y devolver
 * (RF-012 a RF-014), reportes (RF-015, RF-016), notificaciones (RF-017)
 * y auditoría (RF-018). Casos PI-28 a PI-42 del Plan de Pruebas.
 */
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { connectTestDb, disconnectTestDb, createBaseUsers, login, api } = require('./helpers');
const Submission = require('../models/Submission');

const FIELDS = [
  { fieldId: 'matricula_total', label: 'Matrícula total', type: 'number', required: true, min: 0 },
  { fieldId: 'matricula_hombres', label: 'Hombres', type: 'number', required: true, min: 0 },
  { fieldId: 'matricula_mujeres', label: 'Mujeres', type: 'number', required: true, min: 0 },
  { fieldId: 'internet', label: 'Internet', type: 'select', required: true, options: ['Sí', 'No'] },
  { fieldId: 'comedor', label: 'Comedor', type: 'boolean', required: false },
];

describe('Flujo del censo: llenar, enviar, validar y reportar', () => {
  let users;
  let tokens;
  let censusId;
  let submissionId;

  before(async () => {
    await connectTestDb(__filename);
    users = await createBaseUsers();
    tokens = {
      jefatura: await login('jefatura'),
      tecnico: await login('tecnico'),
      tecnico2: await login('tecnico2'),
      director: await login('director'),
      director2: await login('director2'),
      supervisor: await login('supervisor'),
    };
    const j = api(tokens.jefatura);
    const c1 = await j.post('/api/centers').send({ code: 'SJ-0001', name: 'Escuela Uno', region: 'San José', directorId: String(users.director._id) });
    await j.post('/api/centers').send({ code: 'AL-0002', name: 'Escuela Dos', region: 'Alajuela', directorId: String(users.director2._id) });
    await j.post('/api/assignments').send({ technicianId: String(users.tecnico._id), centerId: c1.body.center.id });
    const form = await j.post('/api/forms').send({ title: 'Censo de prueba', status: 'published', fields: FIELDS });
    const census = await j.post('/api/censuses').send({
      name: 'Censo Flujo', year: 2027, formId: form.body.form.id, startDate: '2027-01-01', endDate: '2027-12-31',
    });
    censusId = census.body.census.id;
    await j.patch(`/api/censuses/${censusId}/open`);
  });

  after(disconnectTestDb);

  it('PI-28 el director ve los censos abiertos y obtiene el borrador de su centro (RF-010)', async () => {
    const list = await api(tokens.director).get('/api/censuses');
    assert.equal(list.status, 200);
    assert.ok(list.body.every((c) => c.status === 'OPEN'));
    const mine = await api(tokens.director).get(`/api/submissions/my/${censusId}`);
    assert.equal(mine.status, 200);
    assert.equal(mine.body.status, 'draft');
    assert.equal(mine.body.center.code, 'SJ-0001');
    assert.equal(mine.body.form.fields.length, 5);
    submissionId = mine.body.id;
  });

  it('PI-29 guardar borrador valida tipos (texto en campo numérico → 400) y guarda parciales (200)', async () => {
    const bad = await api(tokens.director).put(`/api/submissions/${submissionId}/responses`).send({ values: { matricula_total: 'muchos' } });
    assert.equal(bad.status, 400);
    const ok = await api(tokens.director).put(`/api/submissions/${submissionId}/responses`).send({ values: { matricula_total: 120 } });
    assert.equal(ok.status, 200);
    assert.equal(ok.body.submission.values.matricula_total, 120);
  });

  it('PI-30 enviar sin los campos obligatorios → 400 (RF-011)', async () => {
    const res = await api(tokens.director).post(`/api/submissions/${submissionId}/submit`).send({ values: { matricula_total: 120 } });
    assert.equal(res.status, 400);
    assert.match(res.body.message, /obligatorio/);
  });

  it('PI-31 otro director no puede ver ni modificar el formulario ajeno (403)', async () => {
    const res = await api(tokens.director2).put(`/api/submissions/${submissionId}/responses`).send({ values: { matricula_total: 1 } });
    assert.equal(res.status, 403);
  });

  it('PI-32 envío completo con datos incoherentes (60 + 50 ≠ 120) queda Enviado (RF-011)', async () => {
    const res = await api(tokens.director).post(`/api/submissions/${submissionId}/submit`).send({
      values: { matricula_total: 120, matricula_hombres: 60, matricula_mujeres: 50, internet: 'Sí', comedor: true },
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.submission.status, 'submitted');
    const again = await api(tokens.director).put(`/api/submissions/${submissionId}/responses`).send({ values: { matricula_total: 1 } });
    assert.equal(again.status, 409);
  });

  it('PI-33 el técnico asignado ve el envío en su bandeja; otro técnico no (RF-012)', async () => {
    const mine = await api(tokens.tecnico).get('/api/submissions?status=submitted');
    assert.equal(mine.body.length, 1);
    const other = await api(tokens.tecnico2).get('/api/submissions?status=submitted');
    assert.equal(other.body.length, 0);
    const forbidden = await api(tokens.tecnico2).get(`/api/submissions/${submissionId}/checks`);
    assert.equal(forbidden.status, 403);
  });

  it('PI-34 la validación de datos detecta la incoherencia de matrícula (RF-012)', async () => {
    const res = await api(tokens.tecnico).get(`/api/submissions/${submissionId}/checks`);
    assert.equal(res.status, 200);
    assert.equal(res.body.passed, false);
    assert.ok(res.body.checks.some((c) => c.rule.startsWith('Coherencia') && !c.passed));
  });

  it('PI-35 no se puede aceptar un formulario que no supera las reglas (409)', async () => {
    const res = await api(tokens.tecnico).patch(`/api/submissions/${submissionId}/accept`).send({});
    assert.equal(res.status, 409);
  });

  it('PI-36 devolver exige comentario (400) y con comentario queda Devuelto (RF-014)', async () => {
    const noComment = await api(tokens.tecnico).patch(`/api/submissions/${submissionId}/return`).send({ comment: '' });
    assert.equal(noComment.status, 400);
    const res = await api(tokens.tecnico).patch(`/api/submissions/${submissionId}/return`).send({ comment: 'La suma por sexo no coincide con el total' });
    assert.equal(res.status, 200);
    assert.equal(res.body.submission.status, 'returned');
  });

  it('PI-37 el director recibe la notificación de devolución, corrige y reenvía', async () => {
    const notes = await api(tokens.director).get('/api/notifications');
    assert.ok(notes.body.items.some((n) => n.title === 'Formulario devuelto'));
    const res = await api(tokens.director).post(`/api/submissions/${submissionId}/submit`).send({
      values: { matricula_total: 120, matricula_hombres: 70, matricula_mujeres: 50, internet: 'Sí', comedor: true },
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.submission.status, 'submitted');
  });

  it('PI-38 el técnico acepta el formulario corregido (RF-013) y queda el historial', async () => {
    const res = await api(tokens.tecnico).patch(`/api/submissions/${submissionId}/accept`).send({ comment: 'Datos correctos' });
    assert.equal(res.status, 200);
    assert.equal(res.body.submission.status, 'accepted');
    assert.equal(res.body.submission.validations.length, 2);
    const stored = await Submission.findById(submissionId);
    assert.equal(stored.status, 'accepted');
    assert.equal(stored.responses.find((r) => r.fieldId === 'matricula_hombres').value, 70);
  });

  it('PI-39 un director no puede validar formularios (403)', async () => {
    const res = await api(tokens.director).patch(`/api/submissions/${submissionId}/accept`).send({});
    assert.equal(res.status, 403);
  });

  it('PI-40 reporte consolidado: avance, totales y distribución (RF-015)', async () => {
    const res = await api(tokens.supervisor).get(`/api/reports?censusId=${censusId}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.counts.centers, 2);
    assert.equal(res.body.counts.accepted, 1);
    assert.equal(res.body.counts.pending, 1);
    assert.equal(res.body.completion, 50);
    const total = res.body.fields.find((f) => f.fieldId === 'matricula_total');
    assert.equal(total.sum, 120);
    const internet = res.body.fields.find((f) => f.fieldId === 'internet');
    assert.equal(internet.distribution['Sí'], 1);
  });

  it('PI-41 descarga del reporte en CSV para Excel (RF-016)', async () => {
    const res = await api(tokens.jefatura).get(`/api/reports/export?censusId=${censusId}&format=csv`);
    assert.equal(res.status, 200);
    assert.match(res.headers['content-type'], /text\/csv/);
    assert.match(res.headers['content-disposition'], /attachment/);
    assert.match(res.text, /Escuela Uno/);
    assert.match(res.text, /Aceptado/);
  });

  it('PI-42 comunicado a directores y marcar como leído (RF-017)', async () => {
    const forbidden = await api(tokens.tecnico).post('/api/notifications').send({ roleName: 'Jefatura DAE', title: 'Hola', message: 'Prueba' });
    assert.equal(forbidden.status, 403);
    const sent = await api(tokens.tecnico).post('/api/notifications').send({
      roleName: 'Director de Centro Educativo', title: 'Recordatorio', message: 'Revise su formulario', type: 'reminder',
    });
    assert.equal(sent.status, 201);
    assert.equal(sent.body.sent, 2);
    const list = await api(tokens.director2).get('/api/notifications');
    const note = list.body.items.find((n) => n.title === 'Recordatorio');
    const read = await api(tokens.director2).patch(`/api/notifications/${note.id}/read`);
    assert.equal(read.status, 200);
    const after = await api(tokens.director2).get('/api/notifications');
    assert.equal(after.body.items.find((n) => n.id === note.id).read, true);
    const del = await api(tokens.director2).delete(`/api/notifications/${note.id}`);
    assert.equal(del.status, 200);
  });

  it('PI-43 historial auditable con filtros (RF-018); sin permiso → 403', async () => {
    const res = await api(tokens.jefatura).get('/api/audit-logs?resourceType=submissions');
    assert.equal(res.status, 200);
    const actions = res.body.items.map((a) => a.action);
    ['SUBMIT', 'RETURN', 'ACCEPT'].forEach((a) => assert.ok(actions.includes(a), `falta ${a}`));
    const logins = await api(tokens.jefatura).get('/api/audit-logs?action=LOGIN&limit=5');
    assert.ok(logins.body.total >= 6);
    assert.equal(logins.body.items.length, 5);
    const denied = await api(tokens.director).get('/api/audit-logs');
    assert.equal(denied.status, 403);
  });
});
