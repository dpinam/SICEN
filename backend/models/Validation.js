const mongoose = require('mongoose');

/**
 * Colección: validations — resultado de cada revisión de un envío por parte
 * de un Técnico DAE (RF-012, RF-013, RF-014). Guarda el historial completo
 * (un envío devuelto y reenviado tendrá varias validaciones).
 */
const validationSchema = new mongoose.Schema(
  {
    submissionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Submission', required: true },
    technicianId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    result: {
      type: String,
      required: true,
      enum: { values: ['accepted', 'returned'], message: 'Resultado de validación no válido' },
    },
    comment: {
      type: String,
      trim: true,
      maxlength: [1000, 'El comentario no puede superar 1000 caracteres'],
      validate: {
        validator(value) {
          return this.result !== 'returned' || (typeof value === 'string' && value.trim().length >= 5);
        },
        message: 'Para devolver un formulario debe indicar un comentario de al menos 5 caracteres',
      },
    },
    checks: {
      type: [{ rule: String, passed: Boolean, message: String, _id: false }],
      default: [],
    },
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: false } }
);

validationSchema.index({ submissionId: 1, createdAt: -1 });

module.exports = mongoose.model('Validation', validationSchema);
