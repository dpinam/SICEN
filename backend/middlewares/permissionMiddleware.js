/**
 * Autorización por permisos del rol (RBAC, RF-002).
 * Permite el acceso si el rol del usuario tiene AL MENOS uno de los permisos
 * indicados. Uso: router.get('/', requireAuth, requirePermission('forms:manage'), handler)
 */
function requirePermission(...permissions) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'No autenticado' });
    }
    const granted = req.user.permissions || [];
    if (!permissions.some((p) => granted.includes(p))) {
      return res.status(403).json({ message: 'No tiene permisos suficientes para realizar esta acción' });
    }
    return next();
  };
}

function hasPermission(req, permission) {
  return Boolean(req.user && (req.user.permissions || []).includes(permission));
}

module.exports = { requirePermission, hasPermission };
