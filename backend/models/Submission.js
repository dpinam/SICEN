const mongoose = require('mongoose');

/**
 * Colección: submissions — envío del formulario censal de un centro para un
 * censo (RF-010, RF-011, RF-013, RF-014). Las respuestas se guardan embebidas
 * (un documento por envío), lo que en MongoDB evita uniones y garantiza que el
 * envío se lea y escriba de forma atómica.
 */
const responseSchema = new mongoose.Schema(
  {
    fieldId: { type: String, required: true },
    value: { type: mongoose.Schema.Types.Mixed },
  },
  { _id: false }
);

const submissionSchema = new mongoose.Schema(
  {
    censusId: { type: mongoose.Schema.Types.ObjectId, ref: 'Census', required: true },
    centerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Center', required: true },
    status: {
      type: String,
      enum: { values: ['draft', 'submitted', 'accepted', 'returned'], message: 'Estado de envío no válido' },
      default: 'draft',
    },
    responses: { type: [responseSchema], default: [] },
    submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    submittedAt: { type: Date },
    validatedAt: { type: Date },
    lastComment: { type: String, trim: true },
  },
  { timestamps: true }
);

// Un solo envío por centro y por censo.
submissionSchema.index({ censusId: 1, centerId: 1 }, { unique: true });

module.exports = mongoose.model('Submission', submissionSchema);
