const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Middleware de autenticación (RF-001): valida el token JWT enviado en
 * "Authorization: Bearer <token>" y carga el usuario desde la base de datos.
 *
 * Cargar el usuario en cada petición garantiza que:
 *  - una cuenta desactivada pierde el acceso de inmediato (no solo al expirar el token);
 *  - los permisos del rol siempre son los vigentes en la colección roles.
 */
async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const [scheme, token] = authHeader.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'No se proporcionó un token de autenticación válido' });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return res.status(401).json({ message: 'Token inválido o expirado' });
  }

  try {
    const user = await User.findById(payload.id).populate('roleId');
    if (!user || user.status !== 'active' || !user.roleId) {
      return res.status(401).json({ message: 'La sesión ya no es válida. Inicie sesión nuevamente.' });
    }
    req.user = {
      id: String(user._id),
      username: user.username,
      email: user.email,
      roleName: user.roleId.name,
      permissions: user.roleId.permissions || [],
    };
    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = { requireAuth };
