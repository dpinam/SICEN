const mongoose = require('mongoose');

/**
 * Colección: centers — centros educativos (RF-010, RF-011, RF-020).
 * Cada centro puede tener un director (usuario con rol Director de Centro).
 */
const centerSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'El código del centro es obligatorio'],
      unique: true,
      trim: true,
      uppercase: true,
      match: [/^[A-Z0-9-]{3,15}$/, 'El código debe tener de 3 a 15 caracteres (letras, números o guion)'],
    },
    name: {
      type: String,
      required: [true, 'El nombre del centro es obligatorio'],
      trim: true,
      minlength: [3, 'El nombre del centro debe tener al menos 3 caracteres'],
      maxlength: [120, 'El nombre del centro no puede superar 120 caracteres'],
    },
    region: {
      type: String,
      required: [true, 'La dirección regional es obligatoria'],
      trim: true,
    },
    circuit: { type: String, trim: true },
    directorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    status: {
      type: String,
      enum: { values: ['active', 'inactive'], message: 'Estado de centro no válido' },
      default: 'active',
    },
  },
  { timestamps: true }
);

// Un director solo puede estar a cargo de un centro (los centros sin director no cuentan).
centerSchema.index(
  { directorId: 1 },
  { unique: true, partialFilterExpression: { directorId: { $type: 'objectId' } } }
);

module.exports = mongoose.model('Center', centerSchema);
