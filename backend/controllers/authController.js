const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = require('../models/User');
const Role = require('../models/Role');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const { logAudit } = require('../utils/audit');
const { isValidEmail, isNonEmptyString } = require('../utils/validators');

const SALT_ROUNDS = 10;

/**
 * Registro público de usuarios. Siempre asigna el rol
 * "Director de Centro Educativo" (perfil de menor privilegio operativo):
 * por seguridad se ignora cualquier "roleName" enviado en el cuerpo, para
 * evitar que alguien se auto-registre con un rol administrativo
 * (escalamiento de privilegios). La asignación de otros roles solo la
 * puede hacer la Jefatura DAE desde Gestión de usuarios
 * (POST /api/users, ver userController.js, RF-002 / RF-019).
 */
const DEFAULT_ROLE = 'Director de Centro Educativo';

/** POST /api/auth/register (RF-001) */
const register = asyncHandler(async (req, res) => {
  const { username, email, password, fullName } = req.body;

  if (!isNonEmptyString(username, 3)) throw new HttpError(400, 'El nombre de usuario debe tener al menos 3 caracteres');
  if (!isValidEmail(email)) throw new HttpError(400, 'El correo electrónico no es válido');
  if (!isNonEmptyString(password, 8)) throw new HttpError(400, 'La contraseña debe tener al menos 8 caracteres');

  const existing = await User.findOne({ $or: [{ email: email.toLowerCase() }, { username }] });
  if (existing) throw new HttpError(409, 'Ya existe un usuario con ese correo o nombre de usuario');

  const role = await Role.findOne({ name: DEFAULT_ROLE });
  if (!role) throw new HttpError(500, 'Los roles base no existen. Ejecute npm run seed:roles.');

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await User.create({ username, email, fullName, passwordHash, roleId: role._id });
  await logAudit({ ip: req.ip, user: { id: user._id } }, 'CREATE', 'users', user._id, { email: user.email, origen: 'registro' });

  res.status(201).json({
    message: 'Usuario registrado exitosamente',
    user: { id: user._id, username: user.username, email: user.email, role: role.name },
  });
});

/** POST /api/auth/login (RF-001): devuelve un token JWT. */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!isValidEmail(email) || !isNonEmptyString(password)) {
    throw new HttpError(400, 'Correo electrónico y contraseña son requeridos');
  }

  const user = await User.findOne({ email: email.toLowerCase() }).populate('roleId');
  if (!user || user.status !== 'active' || !user.roleId) throw new HttpError(401, 'Credenciales inválidas');

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) throw new HttpError(401, 'Credenciales inválidas');

  const role = user.roleId;
  const token = jwt.sign(
    { id: user._id, email: user.email, roleName: role.name, permissions: role.permissions },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );

  await logAudit({ ip: req.ip, user: { id: user._id } }, 'LOGIN', 'users', user._id, { email: user.email });

  res.json({
    token,
    user: {
      id: user._id,
      username: user.username,
      fullName: user.fullName,
      email: user.email,
      role: role.name,
      permissions: role.permissions,
    },
  });
});

module.exports = { register, login };
