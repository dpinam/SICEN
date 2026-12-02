const Submission = require('../models/Submission');
const Census = require('../models/Census');
const Form = require('../models/Form');
const Center = require('../models/Center');
const Assignment = require('../models/Assignment');
const Validation = require('../models/Validation');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const { logAudit } = require('../utils/audit');
const { notifyUsers } = require('../utils/notify');
const { hasPermission } = require('../middlewares/permissionMiddleware');
const { buildResponses, runChecks } = require('../services/submissionRules');

const STATUS_LABEL = { draft: 'Borrador', submitted: 'Enviado', accepted: 'Aceptado', returned: 'Devuelto' };

async function getDirectorCenter(req) {
  const center = await Center.findOne({ directorId: req.user.id, status: 'active' });
  if (!center) throw new HttpError(403, 'Su cuenta no está asignada como director de ningún centro educativo activo');
  return center;
}

async function technicianCenterIds(userId) {
  const assignments = await Assignment.find({ technicianId: userId, active: true }).select('centerId');
  return assignments.map((a) => String(a.centerId));
}

/** Verifica que el usuario autenticado pueda ver o modificar el envío. */
async function assertAccess(req, submission) {
  if (hasPermission(req, 'submissions:view')) return;
  if (hasPermission(req, 'submissions:validate')) {
    const ids = await technicianCenterIds(req.user.id);
    if (ids.includes(String(submission.centerId._id || submission.centerId))) return;
  }
  if (hasPermission(req, 'forms:fill')) {
    const center = await Center.findOne({ directorId: req.user.id });
    if (center && String(center._id) === String(submission.centerId._id || submission.centerId)) return;
  }
  throw new HttpError(403, 'No tiene acceso a este formulario censal');
}

async function loadFull(id) {
  const submission = await Submission.findById(id)
    .populate('centerId', 'code name region')
    .populate({ path: 'censusId', populate: { path: 'formId' } });
  if (!submission) throw new HttpError(404, 'Formulario censal no encontrado');
  return submission;
}

async function toDetailDto(submission) {
  const validations = await Validation.find({ submissionId: submission._id })
    .populate('technicianId', 'username fullName')
    .sort({ createdAt: -1 });
  const census = submission.censusId;
  const values = Object.fromEntries((submission.responses || []).map((r) => [r.fieldId, r.value]));
  return {
    id: submission._id,
    status: submission.status,
    statusLabel: STATUS_LABEL[submission.status],
    submittedAt: submission.submittedAt,
    validatedAt: submission.validatedAt,
    lastComment: submission.lastComment || '',
    updatedAt: submission.updatedAt,
    values,
    center: { id: submission.centerId._id, code: submission.centerId.code, name: submission.centerId.name, region: submission.centerId.region },
    census: { id: census._id, name: census.name, status: census.status, endDate: census.endDate },
    form: { id: census.formId._id, title: census.formId.title, description: census.formId.description, fields: census.formId.fields },
    validations: validations.map((v) => ({
      id: v._id,
      result: v.result,
      comment: v.comment || '',
      checks: v.checks,
      technician: v.technicianId ? v.technicianId.fullName || v.technicianId.username : '',
      createdAt: v.createdAt,
    })),
  };
}

/** GET /api/submissions/my/:censusId (RF-010): formulario del centro del director. */
const getMySubmission = asyncHandler(async (req, res) => {
  const center = await getDirectorCenter(req);
  const census = await Census.findById(req.params.censusId);
  if (!census) throw new HttpError(404, 'Censo no encontrado');

  let submission = await Submission.findOne({ censusId: census._id, centerId: center._id });
  if (!submission) {
    if (census.status !== 'OPEN') throw new HttpError(409, 'El censo no está abierto para recibir formularios');
    try {
      submission = await Submission.create({ censusId: census._id, centerId: center._id });
    } catch (err) {
      if (err.code !== 11000) throw err;
      submission = await Submission.findOne({ censusId: census._id, centerId: center._id });
    }
  }
  res.json(await toDetailDto(await loadFull(submission._id)));
});

function assertEditable(submission) {
  if (submission.censusId.status !== 'OPEN') {
    throw new HttpError(409, 'El censo no está abierto: no se pueden modificar las respuestas');
  }
  if (!['draft', 'returned'].includes(submission.status)) {
    throw new HttpError(409, 'El formulario ya fue enviado y no se puede modificar');
  }
}

/** PUT /api/submissions/:id/responses (RF-010): guarda el borrador. */
const saveResponses = asyncHandler(async (req, res) => {
  const submission = await loadFull(req.params.id);
  await assertAccess(req, submission);
  if (!hasPermission(req, 'forms:fill')) throw new HttpError(403, 'Solo el director del centro puede llenar el formulario');
  assertEditable(submission);

  const { responses, errors } = buildResponses(submission.censusId.formId, req.body.values, { strict: false });
  if (errors.length) throw new HttpError(400, errors.join('. '));

  submission.responses = responses;
  await submission.save();
  await logAudit(req, 'UPDATE', 'submissions', submission._id, { campos: responses.length });
  res.json({ message: 'Borrador guardado', submission: await toDetailDto(submission) });
});

/** POST /api/submissions/:id/submit (RF-011): envío final para validación. */
const submitSubmission = asyncHandler(async (req, res) => {
  const submission = await loadFull(req.params.id);
  await assertAccess(req, submission);
  if (!hasPermission(req, 'forms:submit')) throw new HttpError(403, 'Solo el director del centro puede enviar el formulario');
  assertEditable(submission);

  const input = req.body.values || Object.fromEntries(submission.responses.map((r) => [r.fieldId, r.value]));
  const { responses, errors } = buildResponses(submission.censusId.formId, input, { strict: true });
  if (errors.length) throw new HttpError(400, errors.join('. '));

  submission.responses = responses;
  submission.status = 'submitted';
  submission.submittedBy = req.user.id;
  submission.submittedAt = new Date();
  await submission.save();
  await logAudit(req, 'SUBMIT', 'submissions', submission._id, { centro: submission.centerId.code, censo: submission.censusId.name });

  const assignment = await Assignment.findOne({ centerId: submission.centerId._id, active: true });
  if (assignment) {
    await notifyUsers([assignment.technicianId], {
      title: 'Nuevo formulario por validar',
      message: `${submission.centerId.name} envió el formulario del censo "${submission.censusId.name}".`,
      type: 'info',
    });
  }

  res.json({ message: 'Formulario enviado para validación', submission: await toDetailDto(submission) });
});

/** GET /api/submissions?censusId=&status= (RF-012): bandeja de validación. */
const listSubmissions = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.censusId) filter.censusId = req.query.censusId;
  if (req.query.status) filter.status = req.query.status;
  else filter.status = { $ne: 'draft' };
  if (!hasPermission(req, 'submissions:view')) {
    filter.centerId = { $in: await technicianCenterIds(req.user.id) };
  }
  const items = await Submission.find(filter)
    .populate('centerId', 'code name region')
    .populate('censusId', 'name status')
    .sort({ submittedAt: -1 });
  res.json(items.map((s) => ({
    id: s._id,
    status: s.status,
    statusLabel: STATUS_LABEL[s.status],
    submittedAt: s.submittedAt,
    validatedAt: s.validatedAt,
    center: s.centerId ? { id: s.centerId._id, code: s.centerId.code, name: s.centerId.name, region: s.centerId.region } : null,
    census: s.censusId ? { id: s.censusId._id, name: s.censusId.name, status: s.censusId.status } : null,
  })));
});

/** GET /api/submissions/:id */
const getSubmission = asyncHandler(async (req, res) => {
  const submission = await loadFull(req.params.id);
  await assertAccess(req, submission);
  res.json(await toDetailDto(submission));
});

/** GET /api/submissions/:id/checks (RF-012): ejecuta las reglas de validación. */
const getChecks = asyncHandler(async (req, res) => {
  const submission = await loadFull(req.params.id);
  await assertAccess(req, submission);
  const checks = runChecks(submission.censusId.formId, submission);
  res.json({ passed: checks.every((c) => c.passed), checks });
});

/** PATCH /api/submissions/:id/accept|return (RF-013, RF-014) */
function review(result) {
  return asyncHandler(async (req, res) => {
    const submission = await loadFull(req.params.id);
    await assertAccess(req, submission);
    if (submission.status !== 'submitted') {
      throw new HttpError(409, 'Solo se pueden validar formularios en estado Enviado');
    }

    const comment = (req.body.comment || '').trim();
    const checks = runChecks(submission.censusId.formId, submission);
    if (result === 'accepted' && !checks.every((c) => c.passed)) {
      throw new HttpError(409, 'No se puede aceptar: el formulario no supera todas las reglas de validación');
    }

    await Validation.create({ submissionId: submission._id, technicianId: req.user.id, result, comment, checks });
    submission.status = result;
    submission.validatedAt = new Date();
    submission.lastComment = comment;
    await submission.save();
    await logAudit(req, result === 'accepted' ? 'ACCEPT' : 'RETURN', 'submissions', submission._id, {
      centro: submission.centerId.code,
      comentario: comment,
    });

    const center = await Center.findById(submission.centerId._id);
    if (center && center.directorId) {
      await notifyUsers([center.directorId], {
        title: result === 'accepted' ? 'Formulario aceptado' : 'Formulario devuelto',
        message: result === 'accepted'
          ? `El formulario del censo "${submission.censusId.name}" fue aceptado.`
          : `El formulario del censo "${submission.censusId.name}" fue devuelto: ${comment}`,
        type: result === 'accepted' ? 'info' : 'alert',
      });
    }

    res.json({
      message: result === 'accepted' ? 'Formulario aceptado' : 'Formulario devuelto al centro',
      submission: await toDetailDto(submission),
    });
  });
}

module.exports = {
  getMySubmission,
  saveResponses,
  submitSubmission,
  listSubmissions,
  getSubmission,
  getChecks,
  acceptSubmission: review('accepted'),
  returnSubmission: review('returned'),
};
