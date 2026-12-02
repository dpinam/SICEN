const mongoose = require('mongoose');

/**
 * Colección: auditlogs — historial auditable de operaciones (RF-018).
 * Los registros son de solo inserción: la API no permite editarlos ni borrarlos.
 */
const auditLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  action: {
    type: String,
    required: true,
    enum: ['LOGIN', 'CREATE', 'UPDATE', 'DELETE', 'STATUS_CHANGE', 'SUBMIT', 'ACCEPT', 'RETURN', 'ASSIGN', 'UNASSIGN'],
  },
  resourceType: { type: String, required: true },
  resourceId: { type: mongoose.Schema.Types.ObjectId },
  details: { type: mongoose.Schema.Types.Mixed },
  ip: { type: String },
  timestamp: { type: Date, default: Date.now },
});

auditLogSchema.index({ timestamp: -1 });
auditLogSchema.index({ userId: 1, timestamp: -1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
