const mongoose = require('mongoose');

const FIELD_TYPES = ['text', 'number', 'select', 'date', 'boolean'];

/**
 * Subdocumento: campo de un formulario censal.
 */
const fieldSchema = new mongoose.Schema(
  {
    fieldId: {
      type: String,
      required: [true, 'Cada campo necesita un identificador'],
      trim: true,
      match: [/^[a-z][a-z0-9_]{1,39}$/, 'El identificador del campo debe usar minúsculas, números o "_" (ej. matricula_total)'],
    },
    label: {
      type: String,
      required: [true, 'Cada campo necesita una etiqueta'],
      trim: true,
      maxlength: [120, 'La etiqueta no puede superar 120 caracteres'],
    },
    type: {
      type: String,
      required: true,
      enum: { values: FIELD_TYPES, message: 'Tipo de campo no válido' },
    },
    required: { type: Boolean, default: false },
    options: { type: [String], default: [] },
    min: { type: Number },
    max: { type: Number },
  },
  { _id: false }
);

/**
 * Colección: forms — formularios censales configurables (RF-003, RF-004, RF-005).
 */
const formSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'El título es obligatorio'],
      trim: true,
      minlength: [3, 'El título debe tener al menos 3 caracteres'],
      maxlength: [150, 'El título no puede superar 150 caracteres'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'La descripción no puede superar 500 caracteres'],
    },
    fields: {
      type: [fieldSchema],
      validate: [
        { validator: (v) => Array.isArray(v) && v.length > 0, message: 'El formulario debe tener al menos un campo' },
        {
          validator: (v) => new Set(v.map((f) => f.fieldId)).size === v.length,
          message: 'Los identificadores de los campos no se pueden repetir',
        },
        {
          validator: (v) => v.every((f) => f.type !== 'select' || (f.options && f.options.length >= 2)),
          message: 'Los campos de selección necesitan al menos dos opciones',
        },
      ],
    },
    status: {
      type: String,
      enum: { values: ['draft', 'published', 'archived'], message: 'Estado de formulario no válido' },
      default: 'draft',
    },
    isDeleted: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Form', formSchema);
module.exports.FIELD_TYPES = FIELD_TYPES;
