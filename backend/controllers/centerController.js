const Center = require('../models/Center');
const User = require('../models/User');
const Submission = require('../models/Submission');
const Assignment = require('../models/Assignment');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const { logAudit } = require('../utils/audit');

async function toDto(center) {
  const assignment = await Assignment.findOne({ centerId: center._id, active: true }).populate('technicianId', 'username fullName');
  return {
    id: center._id,
    code: center.code,
    name: center.name,
    region: center.region,
    circuit: center.circuit || '',
    status: center.status,
    director: center.directorId
      ? { id: center.directorId._id, username: center.directorId.username, fullName: center.directorId.fullName || '' }
      : null,
    technician: assignment && assignment.technicianId
      ? { id: assignment.technicianId._id, username: assignment.technicianId.username, fullName: assignment.technicianId.fullName || '' }
      : null,
  };
}

async function validateDirector(directorId, centerId) {
  if (!directorId) return null;
  const director = await User.findById(directorId).populate('roleId');
  if (!director || director.roleId.name !== 'Director de Centro Educativo') {
    throw new HttpError(400, 'El director seleccionado debe tener el rol Director de Centro Educativo');
  }
  const other = await Center.findOne({ directorId, _id: { $ne: centerId } });
  if (other) throw new HttpError(409, `Ese director ya está a cargo del centro ${other.name}`);
  return director._id;
}

/** GET /api/centers (RF-020) */
const listCenters = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.region) filter.region = req.query.region;
  const centers = await Center.find(filter).populate('directorId', 'username fullName').sort({ name: 1 });
  res.json(await Promise.all(centers.map(toDto)));
});

/** GET /api/centers/:id */
const getCenter = asyncHandler(async (req, res) => {
  const center = await Center.findById(req.params.id).populate('directorId', 'username fullName');
  if (!center) throw new HttpError(404, 'Centro educativo no encontrado');
  res.json(await toDto(center));
});

/** POST /api/centers */
const createCenter = asyncHandler(async (req, res) => {
  const { code, name, region, circuit, directorId } = req.body;
  const center = new Center({ code, name, region, circuit });
  center.directorId = await validateDirector(directorId || null, center._id);
  await center.save();
  await center.populate('directorId', 'username fullName');
  await logAudit(req, 'CREATE', 'centers', center._id, { code: center.code, name: center.name });
  res.status(201).json({ message: 'Centro educativo registrado', center: await toDto(center) });
});

/** PUT /api/centers/:id */
const updateCenter = asyncHandler(async (req, res) => {
  const center = await Center.findById(req.params.id);
  if (!center) throw new HttpError(404, 'Centro educativo no encontrado');
  const { code, name, region, circuit, status, directorId } = req.body;
  if (code !== undefined) center.code = code;
  if (name !== undefined) center.name = name;
  if (region !== undefined) center.region = region;
  if (circuit !== undefined) center.circuit = circuit;
  if (status !== undefined) center.status = status;
  if (directorId !== undefined) center.directorId = await validateDirector(directorId || null, center._id);
  await center.save();
  await center.populate('directorId', 'username fullName');
  await logAudit(req, 'UPDATE', 'centers', center._id, { code: center.code });
  res.json({ message: 'Centro educativo actualizado', center: await toDto(center) });
});

/** DELETE /api/centers/:id: no se permite si el centro ya tiene envíos. */
const deleteCenter = asyncHandler(async (req, res) => {
  const center = await Center.findById(req.params.id);
  if (!center) throw new HttpError(404, 'Centro educativo no encontrado');
  const submissions = await Submission.countDocuments({ centerId: center._id });
  if (submissions > 0) {
    throw new HttpError(409, 'No se puede eliminar: el centro ya tiene formularios censales. Puede desactivarlo.');
  }
  await Assignment.deleteMany({ centerId: center._id });
  await center.deleteOne();
  await logAudit(req, 'DELETE', 'centers', center._id, { code: center.code });
  res.json({ message: 'Centro educativo eliminado' });
});

module.exports = { listCenters, getCenter, createCenter, updateCenter, deleteCenter };
