const mongoose = require('mongoose');

/**
 * Colección: news — canal de noticias del censo escolar (RF-021).
 * Las publica la Jefatura DAE; las leen todos los usuarios autenticados.
 */
const NEWS_CATEGORIES = ['Censo', 'Circular', 'Capacitación', 'Aviso'];

const attachmentSchema = new mongoose.Schema(
  {
    label: {
      type: String,
      required: [true, 'Cada documento adjunto necesita un nombre'],
      trim: true,
      maxlength: [120, 'El nombre del documento no puede superar 120 caracteres'],
    },
    url: {
      type: String,
      required: [true, 'Cada documento adjunto necesita un enlace'],
      trim: true,
      match: [/^https?:\/\/\S+$/i, 'El enlace del documento debe comenzar con http:// o https://'],
    },
  },
  { _id: false }
);

const newsSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'El título es obligatorio'],
      trim: true,
      minlength: [5, 'El título debe tener al menos 5 caracteres'],
      maxlength: [160, 'El título no puede superar 160 caracteres'],
    },
    summary: {
      type: String,
      required: [true, 'El resumen es obligatorio'],
      trim: true,
      maxlength: [300, 'El resumen no puede superar 300 caracteres'],
    },
    body: {
      type: String,
      required: [true, 'El contenido es obligatorio'],
      trim: true,
      maxlength: [8000, 'El contenido no puede superar 8000 caracteres'],
    },
    category: {
      type: String,
      enum: { values: NEWS_CATEGORIES, message: 'Categoría de noticia no válida' },
      default: 'Censo',
    },
    featured: { type: Boolean, default: false },
    status: {
      type: String,
      enum: { values: ['draft', 'published'], message: 'Estado de noticia no válido' },
      default: 'published',
    },
    publishedAt: { type: Date, default: Date.now },
    attachments: {
      type: [attachmentSchema],
      default: [],
      validate: { validator: (v) => v.length <= 5, message: 'Una noticia admite como máximo 5 documentos adjuntos' },
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

newsSchema.index({ status: 1, publishedAt: -1 });

module.exports = mongoose.model('News', newsSchema);
module.exports.NEWS_CATEGORIES = NEWS_CATEGORIES;
