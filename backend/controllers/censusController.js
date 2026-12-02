const Census = require('../models/Census');
const Form = require('../models/Form');
const Submission = require('../models/Submission');
const Center = require('../models/Center');
const User = require('../models/User');
const Role = require('../models/Role');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const { logAudit } = require('../utils/audit');
const { notifyUsers } = require('../utils/notify');
const { hasPermission } = require('../middlewares/permissionMiddleware');

const TRANSITIONS = {
  open: { from: ['CONFIGURED', 'PAUSED'], to: 'OPEN', label: 'abierto' },
  pause: { from: ['OPEN'], to: 'PAUSED', label: 'pausado' },
  close: { from: ['OPEN', 'PAUSED'], to: 'CLOSED', label: 'cerrado' },
};

async function toDto(census) {
  const [total, submitted, accepted, returned] = await Promise.all([
    Center.countDocuments({ status: 'active' }),
    Submission.countDocuments({ censusId: census._id, status: { $in: ['submitted', 'accepted', 'returned'] } }),
    Submission.countDocuments({ censusId: census._id, status: 'accepted' }),
    Submission.countDocuments({ censusId: census._id, status: 'returned' }),
  ]);
  return {
    id: census._id,
    name: census.name,
    year: census.year,
    status: census.status,
    startDate: census.startDate,
    endDate: census.endDate,
    form: census.formId && census.formId.title
      ? { id: census.formId._id, title: census.formId.title }
      : { id: census.formId },
    progress: { centers: total, submitted, accepted, returned },
    createdAt: census.createdAt,
  };
}

async function ensurePublishedForm(formId) {
  const form = await Form.findOne({ _id: formId, isDeleted: false });
  if (!form) throw new HttpError(400, 'El formulario seleccionado no existe');
  if (form.status !== 'published') throw new HttpError(400, 'El formulario debe estar publicado para usarse en un censo');
  return form;
}

/** GET /api/censuses?status= (RF-006): directores solo ven censos abiertos. */
const listCensuses = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  const canSeeAll = hasPermission(req, 'census:manage') || hasPermission(req, 'census:view')
    || hasPermission(req, 'reports:view') || hasPermission(req, 'submissions:validate');
  if (!canSeeAll) filter.status = 'OPEN';
  const censuses = await Census.find(filter).populate('formId', 'title').sort({ createdAt: -1 });
  res.json(await Promise.all(censuses.map(toDto)));
});

/** GET /api/censuses/:id */
const getCensus = asyncHandler(async (req, res) => {
  const census = await Census.findById(req.params.id).populate('formId', 'title');
  if (!census) throw new HttpError(404, 'Censo no encontrado');
  res.json(await toDto(census));
});

/** POST /api/censuses (RF-006): crea y configura un censo. */
const createCensus = asyncHandler(async (req, res) => {
  const { name, year, formId, startDate, endDate } = req.body;
  if (formId) await ensurePublishedForm(formId);
  const census = await Census.create({ name, year, formId, startDate, endDate, createdBy: req.user.id });
  await census.populate('formId', 'title');
  await logAudit(req, 'CREATE', 'censuses', census._id, { name: census.name });
  res.status(201).json({ message: 'Censo configurado correctamente', census: await toDto(census) });
});

/** PUT /api/censuses/:id (RF-006): solo mientras el censo no se ha abierto. */
const updateCensus = asyncHandler(async (req, res) => {
  const census = await Census.findById(req.params.id);
  if (!census) throw new HttpError(404, 'Censo no encontrado');
  if (census.status !== 'CONFIGURED') {
    throw new HttpError(409, 'Solo se puede editar un censo que todavía no se ha abierto');
  }
  const changes = {};
  ['name', 'year', 'formId', 'startDate', 'endDate'].forEach((k) => {
    if (req.body[k] !== undefined) changes[k] = req.body[k];
  });
  if (changes.formId !== undefined) await ensurePublishedForm(changes.formId);
  census.set(changes);
  await census.save();
  await census.populate('formId', 'title');
  await logAudit(req, 'UPDATE', 'censuses', census._id, { name: census.name });
  res.json({ message: 'Censo actualizado correctamente', census: await toDto(census) });
});

/** DELETE /api/censuses/:id: solo censos sin abrir y sin envíos. */
const deleteCensus = asyncHandler(async (req, res) => {
  const census = await Census.findById(req.params.id);
  if (!census) throw new HttpError(404, 'Censo no encontrado');
  if (census.status !== 'CONFIGURED') throw new HttpError(409, 'Solo se puede eliminar un censo que no se ha abierto');
  if (await Submission.countDocuments({ censusId: census._id })) {
    throw new HttpError(409, 'No se puede eliminar: el censo ya tiene formularios');
  }
  await census.deleteOne();
  await logAudit(req, 'DELETE', 'censuses', census._id, { name: census.name });
  res.json({ message: 'Censo eliminado correctamente' });
});

/** PATCH /api/censuses/:id/open|pause|close (RF-007, RF-008, RF-009) */
function changeStatus(action) {
  return asyncHandler(async (req, res) => {
    const rule = TRANSITIONS[action];
    const census = await Census.findById(req.params.id);
    if (!census) throw new HttpError(404, 'Censo no encontrado');
    if (!rule.from.includes(census.status)) {
      throw new HttpError(409, `No se puede pasar de ${census.status} a ${rule.to}`);
    }
    if (action === 'open') await ensurePublishedForm(census.formId);

    const previous = census.status;
    census.status = rule.to;
    await census.save();
    await census.populate('formId', 'title');
    await logAudit(req, 'STATUS_CHANGE', 'censuses', census._id, { from: previous, to: rule.to });

    // Notifica a los directores de los centros activos (RF-017).
    const directorRole = await Role.findOne({ name: 'Director de Centro Educativo' });
    const centers = await Center.find({ status: 'active', directorId: { $ne: null } }).select('directorId');
    const directors = directorRole
      ? await User.find({ _id: { $in: centers.map((c) => c.directorId) }, status: 'active' }).select('_id')
      : [];
    await notifyUsers(directors.map((d) => d._id), {
      title: `Censo ${rule.label}: ${census.name}`,
      message: action === 'open'
        ? `El censo "${census.name}" está abierto. Complete y envíe el formulario de su centro antes del ${census.endDate.toLocaleDateString('es-CR')}.`
        : `El censo "${census.name}" fue ${rule.label}.`,
      type: action === 'open' ? 'reminder' : 'alert',
    });

    res.json({ message: `Censo ${rule.label} correctamente`, census: await toDto(census) });
  });
}

module.exports = {
  listCensuses,
  getCensus,
  createCensus,
  updateCensus,
  deleteCensus,
  openCensus: changeStatus('open'),
  pauseCensus: changeStatus('pause'),
  closeCensus: changeStatus('close'),
};
