const AuditLog = require('../models/AuditLog');

/**
 * Registra una acción en el historial auditable (RF-018).
 * Nunca interrumpe la operación principal: si el registro falla, solo se
 * reporta en la consola del servidor.
 */
async function logAudit(req, action, resourceType, resourceId, details) {
  try {
    await AuditLog.create({
      userId: req.user ? req.user.id : details && details.userId,
      action,
      resourceType,
      resourceId,
      details,
      ip: req.ip,
    });
  } catch (err) {
    console.error('[SICEN] No se pudo registrar la auditoría:', err.message);
  }
}

module.exports = { logAudit };
