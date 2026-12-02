const bcrypt = require('bcryptjs');

const User = require('../models/User');
const Role = require('../models/Role');
const Center = require('../models/Center');
const Assignment = require('../models/Assignment');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const { logAudit } = require('../utils/audit');
const { isValidEmail, isNonEmptyString } = require('../utils/validators');

const SALT_ROUNDS = 10;

function toDto(user) {
  return {
    id: user._id,
    username: user.username,
    fullName: user.fullName || '',
    email: user.email,
    role: user.roleId ? user.roleId.name : null,
    status: user.status,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

/** GET /api/users/me (RF-001): perfil del usuario autenticado con sus permisos. */
const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).populate('roleId');
  if (!user) throw new HttpError(404, 'Usuario no encontrado');
  const center = await Center.findOne({ directorId: user._id }).select('code name');
  res.json({
    ...toDto(user),
    permissions: user.roleId.permissions,
    center: center ? { id: center._id, code: center.code, name: center.name } : null,
  });
});

/** GET /api/users?role=&status= (RF-019): lista de usuarios. */
const listUsers = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.role) {
    const role = await Role.findOne({ name: req.query.role });
    if (!role) return res.json([]);
    filter.roleId = role._id;
  }
  const users = await User.find(filter).populate('roleId').sort({ createdAt: -1 });
  return res.json(users.map(toDto));
});

/** GET /api/users/:id (RF-019) */
const getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).populate('roleId');
  if (!user) throw new HttpError(404, 'Usuario no encontrado');
  res.json(toDto(user));
});

/** POST /api/users (RF-019, RF-002): registra un colaborador y le asigna un rol. */
const createUser = asyncHandler(async (req, res) => {
  const { username, email, password, roleName, fullName } = req.body;

  if (!isNonEmptyString(username, 3)) throw new HttpError(400, 'El nombre de usuario debe tener al menos 3 caracteres');
  if (!isValidEmail(email)) throw new HttpError(400, 'El correo electrónico no es válido');
  if (!isNonEmptyString(password, 8)) throw new HttpError(400, 'La contraseña debe tener al menos 8 caracteres');
  if (!isNonEmptyString(roleName)) throw new HttpError(400, 'Debe indicar el rol a asignar');

  const role = await Role.findOne({ name: roleName });
  if (!role) throw new HttpError(400, `El rol "${roleName}" no existe`);

  const existing = await User.findOne({ $or: [{ email: email.toLowerCase() }, { username }] });
  if (existing) throw new HttpError(409, 'Ya existe un usuario con ese correo o nombre de usuario');

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await User.create({ username, email, fullName, passwordHash, roleId: role._id });
  await user.populate('roleId');
  await logAudit(req, 'CREATE', 'users', user._id, { email: user.email, role: role.name });

  res.status(201).json({ message: 'Colaborador registrado exitosamente', user: toDto(user) });
});

/** PUT /api/users/:id (RF-019, RF-002): edita datos y rol de un colaborador. */
const updateUser = asyncHandler(async (req, res) => {
  const { username, email, fullName, roleName, password } = req.body;
  const user = await User.findById(req.params.id).populate('roleId');
  if (!user) throw new HttpError(404, 'Usuario no encontrado');

  if (username !== undefined) {
    if (!isNonEmptyString(username, 3)) throw new HttpError(400, 'El nombre de usuario debe tener al menos 3 caracteres');
    user.username = username.trim();
  }
  if (email !== undefined) {
    if (!isValidEmail(email)) throw new HttpError(400, 'El correo electrónico no es válido');
    user.email = email;
  }
  if (fullName !== undefined) user.fullName = fullName;
  if (password) {
    if (!isNonEmptyString(password, 8)) throw new HttpError(400, 'La contraseña debe tener al menos 8 caracteres');
    user.passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  }
  if (roleName !== undefined && roleName !== user.roleId.name) {
    if (String(user._id) === req.user.id) throw new HttpError(400, 'No puede cambiar el rol de su propia cuenta');
    const role = await Role.findOne({ name: roleName });
    if (!role) throw new HttpError(400, `El rol "${roleName}" no existe`);
    user.roleId = role._id;
  }

  await user.save();
  await user.populate('roleId');
  await logAudit(req, 'UPDATE', 'users', user._id, { email: user.email, role: user.roleId.name });
  res.json({ message: 'Colaborador actualizado correctamente', user: toDto(user) });
});

/** PATCH /api/users/:id/status (RF-019): activa o desactiva una cuenta. */
const updateUserStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['active', 'inactive'].includes(status)) throw new HttpError(400, 'El estado debe ser "active" o "inactive"');
  if (req.params.id === req.user.id) throw new HttpError(400, 'No puede cambiar el estado de su propia cuenta');

  const user = await User.findById(req.params.id).populate('roleId');
  if (!user) throw new HttpError(404, 'Usuario no encontrado');

  user.status = status;
  await user.save();
  await logAudit(req, 'STATUS_CHANGE', 'users', user._id, { email: user.email, status });
  res.json({ message: 'Estado actualizado correctamente', user: toDto(user) });
});

/** DELETE /api/users/:id (RF-019): elimina un colaborador y libera sus relaciones. */
const deleteUser = asyncHandler(async (req, res) => {
  if (req.params.id === req.user.id) throw new HttpError(400, 'No puede eliminar su propia cuenta');
  const user = await User.findById(req.params.id);
  if (!user) throw new HttpError(404, 'Usuario no encontrado');

  await Center.updateMany({ directorId: user._id }, { $set: { directorId: null } });
  await Assignment.updateMany({ technicianId: user._id, active: true }, { $set: { active: false } });
  await user.deleteOne();
  await logAudit(req, 'DELETE', 'users', user._id, { email: user.email });
  res.json({ message: 'Colaborador eliminado correctamente' });
});

module.exports = { getProfile, listUsers, getUser, createUser, updateUser, updateUserStatus, deleteUser };
