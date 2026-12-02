const Form = require('../models/Form');
const Census = require('../models/Census');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const { logAudit } = require('../utils/audit');

function toDto(form, censusCount = 0) {
  return {
    id: form._id,
    title: form.title,
    description: form.description || '',
    status: form.status,
    fields: form.fields,
    censusCount,
    createdAt: form.createdAt,
    updatedAt: form.updatedAt,
  };
}

function pickFields(body) {
  const data = {};
  ['title', 'description', 'status', 'fields'].forEach((k) => {
    if (body[k] !== undefined) data[k] = body[k];
  });
  return data;
}

/** GET /api/forms?status= (RF-003) */
const listForms = asyncHandler(async (req, res) => {
  const filter = { isDeleted: false };
  if (req.query.status) filter.status = req.query.status;
  const forms = await Form.find(filter).sort({ updatedAt: -1 });
  const counts = await Census.aggregate([{ $group: { _id: '$formId', n: { $sum: 1 } } }]);
  const byForm = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
  res.json(forms.map((f) => toDto(f, byForm[String(f._id)] || 0)));
});

/** GET /api/forms/:id (RF-003, RF-004) */
const getForm = asyncHandler(async (req, res) => {
  const form = await Form.findOne({ _id: req.params.id, isDeleted: false });
  if (!form) throw new HttpError(404, 'Formulario no encontrado');
  res.json(toDto(form, await Census.countDocuments({ formId: form._id })));
});

/** POST /api/forms (RF-003): crea un formulario censal configurable. */
const createForm = asyncHandler(async (req, res) => {
  const form = await Form.create({ ...pickFields(req.body), createdBy: req.user.id });
  await logAudit(req, 'CREATE', 'forms', form._id, { title: form.title });
  res.status(201).json({ message: 'Formulario creado correctamente', form: toDto(form) });
});

/** PUT /api/forms/:id (RF-004): no se modifican los campos si un censo abierto lo usa. */
const updateForm = asyncHandler(async (req, res) => {
  const form = await Form.findOne({ _id: req.params.id, isDeleted: false });
  if (!form) throw new HttpError(404, 'Formulario no encontrado');

  const data = pickFields(req.body);
  if (data.fields) {
    const inUse = await Census.countDocuments({ formId: form._id, status: { $in: ['OPEN', 'PAUSED', 'CLOSED'] } });
    if (inUse > 0) {
      throw new HttpError(409, 'No se pueden modificar los campos: el formulario ya se usa en un censo abierto o cerrado');
    }
  }
  form.set(data);
  await form.save();
  await logAudit(req, 'UPDATE', 'forms', form._id, { title: form.title, status: form.status });
  res.json({ message: 'Formulario actualizado correctamente', form: toDto(form) });
});

/** DELETE /api/forms/:id (RF-005): borrado lógico. */
const deleteForm = asyncHandler(async (req, res) => {
  const form = await Form.findOne({ _id: req.params.id, isDeleted: false });
  if (!form) throw new HttpError(404, 'Formulario no encontrado');
  const active = await Census.countDocuments({ formId: form._id, status: { $in: ['OPEN', 'PAUSED'] } });
  if (active > 0) throw new HttpError(409, 'No se puede eliminar: el formulario se usa en un censo abierto o pausado');
  form.isDeleted = true;
  form.status = 'archived';
  await form.save();
  await logAudit(req, 'DELETE', 'forms', form._id, { title: form.title });
  res.json({ message: 'Formulario eliminado correctamente' });
});

module.exports = { listForms, getForm, createForm, updateForm, deleteForm };
