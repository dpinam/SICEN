const Census = require('../models/Census');
const Center = require('../models/Center');
const Submission = require('../models/Submission');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');

const STATUS_LABEL = { draft: 'Borrador', submitted: 'Enviado', accepted: 'Aceptado', returned: 'Devuelto', pending: 'Sin enviar' };

/**
 * Construye el reporte consolidado de un censo (RF-015).
 * scope = 'accepted' (solo datos validados, por defecto) o 'all' (incluye enviados/devueltos).
 */
async function buildReport(censusId, { region, scope = 'accepted' } = {}) {
  const census = await Census.findById(censusId).populate('formId');
  if (!census) throw new HttpError(404, 'Censo no encontrado');
  const form = census.formId;

  const centerFilter = { status: 'active' };
  if (region) centerFilter.region = region;
  const centers = await Center.find(centerFilter).sort({ region: 1, name: 1 });
  const submissions = await Submission.find({ censusId: census._id, centerId: { $in: centers.map((c) => c._id) } });
  const byCenter = Object.fromEntries(submissions.map((s) => [String(s.centerId), s]));

  const counts = { centers: centers.length, pending: 0, draft: 0, submitted: 0, accepted: 0, returned: 0 };
  const regions = {};
  const rows = centers.map((c) => {
    const s = byCenter[String(c._id)];
    const status = s ? s.status : 'pending';
    counts[status] += 1;
    regions[c.region] = regions[c.region] || { region: c.region, centers: 0, submitted: 0, accepted: 0 };
    regions[c.region].centers += 1;
    if (s && s.status !== 'draft') regions[c.region].submitted += 1;
    if (s && s.status === 'accepted') regions[c.region].accepted += 1;
    return {
      center: { code: c.code, name: c.name, region: c.region },
      status,
      statusLabel: STATUS_LABEL[status],
      submittedAt: s ? s.submittedAt : null,
      values: s ? Object.fromEntries(s.responses.map((r) => [r.fieldId, r.value])) : {},
    };
  });

  const included = rows.filter((r) => (scope === 'all' ? ['submitted', 'accepted', 'returned'] : ['accepted']).includes(r.status));
  const fields = form.fields.map((f) => {
    const values = included.map((r) => r.values[f.fieldId]).filter((v) => v !== undefined && v !== null && v !== '');
    if (f.type === 'number') {
      const nums = values.map(Number).filter(Number.isFinite);
      const sum = nums.reduce((a, b) => a + b, 0);
      return {
        fieldId: f.fieldId, label: f.label, type: f.type, responses: nums.length,
        sum, avg: nums.length ? Math.round((sum / nums.length) * 100) / 100 : 0,
        min: nums.length ? Math.min(...nums) : null, max: nums.length ? Math.max(...nums) : null,
      };
    }
    if (f.type === 'select' || f.type === 'boolean') {
      const options = f.type === 'boolean' ? ['Sí', 'No'] : f.options;
      const distribution = Object.fromEntries(options.map((o) => [o, 0]));
      values.forEach((v) => {
        const key = f.type === 'boolean' ? (v === true ? 'Sí' : 'No') : String(v);
        if (key in distribution) distribution[key] += 1;
      });
      return { fieldId: f.fieldId, label: f.label, type: f.type, responses: values.length, distribution };
    }
    return { fieldId: f.fieldId, label: f.label, type: f.type, responses: values.length };
  });

  return {
    census: { id: census._id, name: census.name, year: census.year, status: census.status },
    form: { id: form._id, title: form.title, fields: form.fields },
    scope,
    region: region || null,
    counts,
    completion: counts.centers ? Math.round(((counts.submitted + counts.accepted + counts.returned) / counts.centers) * 100) : 0,
    regions: Object.values(regions),
    fields,
    rows,
    generatedAt: new Date(),
  };
}

/** GET /api/reports?censusId=&region=&scope= (RF-015) */
const getReport = asyncHandler(async (req, res) => {
  if (!req.query.censusId) throw new HttpError(400, 'Debe indicar el censo (censusId)');
  res.json(await buildReport(req.query.censusId, req.query));
});

function csvCell(value) {
  if (value === null || value === undefined) return '';
  let s = typeof value === 'boolean' ? (value ? 'Sí' : 'No') : String(value);
  if (/^[=+\-@]/.test(s)) s = `'${s}`; // evita inyección de fórmulas al abrir en Excel
  return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** GET /api/reports/export?censusId=&format=csv (RF-016): descarga para Excel. */
const exportReport = asyncHandler(async (req, res) => {
  if (!req.query.censusId) throw new HttpError(400, 'Debe indicar el censo (censusId)');
  const report = await buildReport(req.query.censusId, { ...req.query, scope: 'all' });
  const headers = ['Código', 'Centro educativo', 'Región', 'Estado', 'Fecha de envío', ...report.form.fields.map((f) => f.label)];
  const lines = [headers.map(csvCell).join(';')];
  report.rows.forEach((r) => {
    lines.push([
      r.center.code, r.center.name, r.center.region, r.statusLabel,
      r.submittedAt ? new Date(r.submittedAt).toISOString().slice(0, 10) : '',
      ...report.form.fields.map((f) => r.values[f.fieldId]),
    ].map(csvCell).join(';'));
  });
  const filename = `reporte-${report.census.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.csv`;
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.send(`﻿${lines.join('\r\n')}`);
});

module.exports = { getReport, exportReport, buildReport };
