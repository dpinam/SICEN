/**
 * Script de semilla: datos de ejemplo para probar el flujo completo del censo.
 *  - 4 centros educativos (el primero dirigido por la cuenta demo del Director)
 *  - asignación del Técnico DAE demo a esos centros
 *  - un formulario censal publicado
 *  - un censo ABIERTO con ese formulario
 * Es idempotente: no duplica datos si se ejecuta varias veces.
 * Uso: npm run seed:sample  (o npm run seed:demo para todo junto)
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Center = require('../models/Center');
const Form = require('../models/Form');
const Census = require('../models/Census');
const Assignment = require('../models/Assignment');
const { upsertRoles, upsertDemoUsers } = require('./seedHelpers');

const CENTERS = [
  { code: 'SJ-0101', name: 'Escuela Los Ángeles', region: 'San José Central', circuit: '01' },
  { code: 'AL-0207', name: 'Liceo de Río Segundo', region: 'Alajuela', circuit: '02' },
  { code: 'CA-0310', name: 'Escuela San Rafael de Oreamuno', region: 'Cartago', circuit: '03' },
  { code: 'HE-0405', name: 'Colegio Técnico de Barva', region: 'Heredia', circuit: '04' },
];

const SAMPLE_FORM = {
  title: 'Censo Escolar Inicial',
  description: 'Matrícula inicial, personal docente y condiciones de infraestructura del centro educativo.',
  status: 'published',
  fields: [
    { fieldId: 'matricula_total', label: 'Matrícula total', type: 'number', required: true, min: 0, max: 5000 },
    { fieldId: 'matricula_hombres', label: 'Estudiantes hombres', type: 'number', required: true, min: 0, max: 5000 },
    { fieldId: 'matricula_mujeres', label: 'Estudiantes mujeres', type: 'number', required: true, min: 0, max: 5000 },
    { fieldId: 'docentes', label: 'Cantidad de docentes', type: 'number', required: true, min: 0, max: 500 },
    { fieldId: 'internet', label: '¿El centro cuenta con internet?', type: 'select', required: true, options: ['Sí', 'No'] },
    { fieldId: 'comedor', label: 'Cuenta con comedor estudiantil', type: 'boolean', required: false },
    { fieldId: 'observaciones', label: 'Observaciones', type: 'text', required: false },
  ],
};

async function seedSample() {
  const roles = await upsertRoles();
  const users = await upsertDemoUsers(roles);
  const jefatura = users['Jefatura DAE'];
  const tecnico = users['Técnico DAE'];
  const director = users['Director de Centro Educativo'];

  const centers = [];
  for (const [i, c] of CENTERS.entries()) {
    const set = { name: c.name, region: c.region, circuit: c.circuit };
    if (i === 0) set.directorId = director._id;
    const center = await Center.findOneAndUpdate(
      { code: c.code },
      { $set: set, $setOnInsert: { code: c.code, status: 'active' } },
      { upsert: true, new: true, runValidators: true }
    );
    centers.push(center);
  }

  for (const center of centers) {
    const active = await Assignment.findOne({ centerId: center._id, active: true });
    if (!active) await Assignment.create({ technicianId: tecnico._id, centerId: center._id });
  }

  let form = await Form.findOne({ title: SAMPLE_FORM.title, isDeleted: false });
  if (!form) form = await Form.create({ ...SAMPLE_FORM, createdBy: jefatura._id });

  const year = new Date().getFullYear() + 1;
  let census = await Census.findOne({ formId: form._id, year });
  if (!census) {
    census = await Census.create({
      name: `Censo Escolar ${year}`,
      year,
      formId: form._id,
      startDate: new Date(),
      endDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 60),
      status: 'OPEN',
      createdBy: jefatura._id,
    });
  }

  return { centers: centers.length, form: form.title, census: `${census.name} (${census.status})` };
}

if (require.main === module) {
  (async () => {
    await connectDB();
    const r = await seedSample();
    console.log(`[SICEN] Centros: ${r.centers} · Formulario: ${r.form} · Censo: ${r.census}`);
    console.log('[SICEN] Datos de ejemplo listos.');
    await mongoose.connection.close();
  })().catch((err) => {
    console.error('[SICEN] Error al cargar los datos de ejemplo:', err.message);
    process.exit(1);
  });
}

module.exports = { seedSample };
