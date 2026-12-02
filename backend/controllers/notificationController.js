const Notification = require('../models/Notification');
const User = require('../models/User');
const Role = require('../models/Role');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const { notifyUsers } = require('../utils/notify');
const { hasPermission } = require('../middlewares/permissionMiddleware');

/** GET /api/notifications (RF-017): notificaciones del usuario autenticado. */
const listMine = asyncHandler(async (req, res) => {
  const items = await Notification.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(100);
  const unread = await Notification.countDocuments({ userId: req.user.id, read: false });
  res.json({
    unread,
    items: items.map((n) => ({ id: n._id, title: n.title, message: n.message, type: n.type, read: n.read, createdAt: n.createdAt })),
  });
});

/** PATCH /api/notifications/:id/read */
const markRead = asyncHandler(async (req, res) => {
  const n = await Notification.findOneAndUpdate({ _id: req.params.id, userId: req.user.id }, { read: true }, { new: true });
  if (!n) throw new HttpError(404, 'Notificación no encontrada');
  res.json({ message: 'Notificación marcada como leída' });
});

/** PATCH /api/notifications/read-all */
const markAllRead = asyncHandler(async (req, res) => {
  const r = await Notification.updateMany({ userId: req.user.id, read: false }, { read: true });
  res.json({ message: 'Notificaciones marcadas como leídas', updated: r.modifiedCount });
});

/** DELETE /api/notifications/:id */
const removeMine = asyncHandler(async (req, res) => {
  const n = await Notification.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
  if (!n) throw new HttpError(404, 'Notificación no encontrada');
  res.json({ message: 'Notificación eliminada' });
});

/**
 * POST /api/notifications (RF-017): envía un comunicado a todos los usuarios
 * activos de un rol. El Técnico DAE solo puede escribir a Directores de Centro.
 */
const sendNotification = asyncHandler(async (req, res) => {
  const { roleName, title, message, type } = req.body;
  if (!roleName) throw new HttpError(400, 'Debe indicar el rol destinatario');
  if (!hasPermission(req, 'users:manage') && roleName !== 'Director de Centro Educativo') {
    throw new HttpError(403, 'Solo puede enviar comunicados a Directores de Centro');
  }
  const role = await Role.findOne({ name: roleName });
  if (!role) throw new HttpError(400, `El rol "${roleName}" no existe`);

  const tmp = new Notification({ userId: req.user.id, title, message, type });
  await tmp.validate();

  const users = await User.find({ roleId: role._id, status: 'active' }).select('_id');
  const created = await notifyUsers(users.map((u) => u._id), { title, message, type });
  res.status(201).json({ message: `Comunicado enviado a ${created.length} usuario(s)`, sent: created.length });
});

module.exports = { listMine, markRead, markAllRead, removeMine, sendNotification };
