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
const News = require('../models/News');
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

const DAY = 1000 * 60 * 60 * 24;
const MEP_DOCS = 'https://www.mep.go.cr/sites/default/files/2026-11/';

/** Noticias de ejemplo para el canal de noticias (RF-021). Se crean una sola vez por título. */
function sampleNews(year) {
  return [
    {
      title: `Inicia la recolección del Censo Escolar ${year} en SICEN`,
      summary: 'Los directores de centro ya pueden ingresar a "Mi censo" para completar el formulario de su institución.',
      body: `El periodo de recolección del Censo Escolar ${year} está abierto. Cada director encontrará el formulario de su centro en el módulo "Mi censo", donde puede guardar borradores y enviarlo cuando esté completo.\n\nLos técnicos de la DAE revisarán cada envío con las reglas de validación del sistema y podrán aceptarlo o devolverlo con observaciones.`,
      category: 'Censo', featured: true, days: 0,
      attachments: [{ label: 'Guía de llenado del Censo Escolar (referencia MEP)', url: `${MEP_DOCS}GuiaLlenadoCE-InformeFinal2026.pdf` }],
    },
    {
      title: 'Circular sobre el Censo Escolar - Informe Final',
      summary: 'Lineamientos para el registro de la información del informe final del censo escolar.',
      body: 'Se comparte la circular de referencia con los lineamientos para el registro de la información del censo escolar. Antes de completar el formulario, revise las fechas, los responsables y las instrucciones de cada modalidad.',
      category: 'Circular', featured: true, days: 2,
      attachments: [{ label: 'Circular DVM-PICR-DPI-DAE-CIR-0002-2026 (referencia MEP)', url: `${MEP_DOCS}DVM-PICR-DPI-DAE-CIR-0002-2026.pdf` }],
    },
    {
      title: 'Capacitación virtual para directores de centro',
      summary: 'Sesión práctica sobre el llenado del formulario, el guardado de borradores y la corrección de formularios devueltos.',
      body: 'La DAE realizará una sesión virtual para directores de centro. Se mostrará paso a paso cómo completar el formulario censal, cómo revisar las reglas de coherencia de la matrícula y cómo atender un formulario devuelto por el técnico.\n\nLa grabación quedará disponible en este canal de noticias.',
      category: 'Capacitación', featured: true, days: 5, attachments: [],
    },
    {
      title: 'Regla de coherencia: la matrícula por sexo debe sumar el total',
      summary: 'El sistema verifica que estudiantes hombres + mujeres sea igual a la matrícula total antes de aceptar un formulario.',
      body: 'Para mejorar la calidad de los datos, SICEN aplica una regla de coherencia: la suma de estudiantes hombres y mujeres debe coincidir con la matrícula total. Si no coincide, el técnico no podrá aceptar el formulario y lo devolverá con un comentario.',
      category: 'Aviso', featured: true, days: 9, attachments: [],
    },
    {
      title: 'Recordatorio: revise sus notificaciones antes de la fecha de cierre',
      summary: 'Los formularios devueltos deben corregirse y reenviarse dentro del periodo del censo.',
      body: 'Si su formulario fue devuelto, encontrará el comentario del técnico en "Mi censo" y en el centro de notificaciones. Corrija los datos indicados y vuelva a enviarlo antes de la fecha de cierre del censo.',
      category: 'Aviso', featured: false, days: 14, attachments: [],
    },
  ];
}

async function seedNews(authorId, year) {
  let created = 0;
  for (const n of sampleNews(year)) {
    const exists = await News.findOne({ title: n.title });
    if (exists) continue;
    const { days, ...data } = n;
    await News.create({ ...data, publishedAt: new Date(Date.now() - days * DAY), createdBy: authorId });
    created += 1;
  }
  return created;
}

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

  const news = await seedNews(jefatura._id, year);

  return { centers: centers.length, form: form.title, census: `${census.name} (${census.status})`, news };
}

if (require.main === module) {
  (async () => {
    await connectDB();
    const r = await seedSample();
    console.log(`[SICEN] Centros: ${r.centers} · Formulario: ${r.form} · Censo: ${r.census} · Noticias nuevas: ${r.news}`);
    console.log('[SICEN] Datos de ejemplo listos.');
    await mongoose.connection.close();
  })().catch((err) => {
    console.error('[SICEN] Error al cargar los datos de ejemplo:', err.message);
    process.exit(1);
  });
}

module.exports = { seedSample };
