const Assignment = require('../models/Assignment');
const User = require('../models/User');
const Center = require('../models/Center');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const { logAudit } = require('../utils/audit');
const { notifyUsers } = require('../utils/notify');

function toDto(a) {
  return {
    id: a._id,
    active: a.active,
    assignedAt: a.assignedAt,
    technician: a.technicianId ? { id: a.technicianId._id, username: a.technicianId.username, fullName: a.technicianId.fullName || '' } : null,
    center: a.centerId ? { id: a.centerId._id, code: a.centerId.code, name: a.centerId.name, region: a.centerId.region } : null,
  };
}

/** GET /api/assignments?all=true (RF-020) */
const listAssignments = asyncHandler(async (req, res) => {
  const filter = req.query.all === 'true' ? {} : { active: true };
  const items = await Assignment.find(filter)
    .populate('technicianId', 'username fullName')
    .populate('centerId', 'code name region')
    .sort({ assignedAt: -1 });
  res.json(items.map(toDto));
});

/** POST /api/assignments (RF-020): asigna (o reasigna) un técnico a un centro. */
const createAssignment = asyncHandler(async (req, res) => {
  const { technicianId, centerId } = req.body;
  if (!technicianId || !centerId) throw new HttpError(400, 'Debe seleccionar un técnico y un centro educativo');

  const technician = await User.findById(technicianId).populate('roleId');
  if (!technician || technician.roleId.name !== 'Técnico DAE') throw new HttpError(400, 'El usuario seleccionado no es un Técnico DAE');
  if (technician.status !== 'active') throw new HttpError(400, 'El técnico seleccionado está inactivo');
  const center = await Center.findById(centerId);
  if (!center) throw new HttpError(404, 'Centro educativo no encontrado');

  const current = await Assignment.findOne({ centerId, active: true });
  if (current && String(current.technicianId) === String(technicianId)) {
    throw new HttpError(409, 'Ese técnico ya está asignado a este centro');
  }
  if (current) {
    current.active = false;
    await current.save();
  }

  const assignment = await Assignment.create({ technicianId, centerId });
  await assignment.populate('technicianId', 'username fullName');
  await assignment.populate('centerId', 'code name region');
  await logAudit(req, 'ASSIGN', 'assignments', assignment._id, { tecnico: technician.username, centro: center.code });
  await notifyUsers([technician._id], {
    title: 'Nuevo centro asignado',
    message: `Se le asignó el centro educativo ${center.name} (${center.code}) para validar sus formularios.`,
  });
  res.status(201).json({ message: 'Técnico asignado correctamente', assignment: toDto(assignment) });
});

/** DELETE /api/assignments/:id (RF-020): finaliza la asignación. */
const removeAssignment = asyncHandler(async (req, res) => {
  const a = await Assignment.findById(req.params.id).populate('centerId', 'code');
  if (!a || !a.active) throw new HttpError(404, 'Asignación activa no encontrada');
  a.active = false;
  await a.save();
  await logAudit(req, 'UNASSIGN', 'assignments', a._id, { centro: a.centerId ? a.centerId.code : '' });
  res.json({ message: 'Asignación finalizada' });
});

module.exports = { listAssignments, createAssignment, removeAssignment };
