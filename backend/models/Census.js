const mongoose = require('mongoose');

const CENSUS_STATUS = ['CONFIGURED', 'OPEN', 'PAUSED', 'CLOSED'];

/**
 * Colección: censuses — ciclo de vida del censo (RF-006 a RF-009).
 * Transiciones válidas: CONFIGURED → OPEN ⇄ PAUSED → CLOSED.
 */
const censusSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'El nombre del censo es obligatorio'],
      trim: true,
      minlength: [3, 'El nombre del censo debe tener al menos 3 caracteres'],
      maxlength: [150, 'El nombre del censo no puede superar 150 caracteres'],
    },
    year: {
      type: Number,
      required: [true, 'El año es obligatorio'],
      min: [2020, 'El año debe ser 2020 o posterior'],
      max: [2100, 'El año no es válido'],
    },
    formId: { type: mongoose.Schema.Types.ObjectId, ref: 'Form', required: [true, 'Debe seleccionar un formulario'] },
    startDate: { type: Date, required: [true, 'La fecha de inicio es obligatoria'] },
    endDate: {
      type: Date,
      required: [true, 'La fecha de cierre es obligatoria'],
      validate: {
        validator(value) {
          return !this.startDate || value > this.startDate;
        },
        message: 'La fecha de cierre debe ser posterior a la fecha de inicio',
      },
    },
    status: {
      type: String,
      enum: { values: CENSUS_STATUS, message: 'Estado de censo no válido' },
      default: 'CONFIGURED',
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Census', censusSchema);
module.exports.CENSUS_STATUS = CENSUS_STATUS;
