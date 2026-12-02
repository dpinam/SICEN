const mongoose = require('mongoose');

/**
 * Colección: assignments — asignación de técnicos DAE a centros (RF-020).
 * Resuelve la relación N:M técnico ↔ centro; un centro tiene como máximo un
 * técnico activo a la vez.
 */
const assignmentSchema = new mongoose.Schema(
  {
    technicianId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: [true, 'Debe seleccionar un técnico'] },
    centerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Center', required: [true, 'Debe seleccionar un centro'] },
    assignedAt: { type: Date, default: Date.now },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

assignmentSchema.index({ centerId: 1 }, { unique: true, partialFilterExpression: { active: true } });
assignmentSchema.index({ technicianId: 1, active: 1 });

module.exports = mongoose.model('Assignment', assignmentSchema);
