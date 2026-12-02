const mongoose = require('mongoose');

/**
 * Colección: notifications — centro de notificaciones (RF-017).
 */
const notificationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: {
      type: String,
      required: [true, 'El título es obligatorio'],
      trim: true,
      maxlength: [120, 'El título no puede superar 120 caracteres'],
    },
    message: {
      type: String,
      required: [true, 'El mensaje es obligatorio'],
      trim: true,
      maxlength: [1000, 'El mensaje no puede superar 1000 caracteres'],
    },
    type: {
      type: String,
      enum: { values: ['info', 'alert', 'reminder'], message: 'Tipo de notificación no válido' },
      default: 'info',
    },
    read: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: false } }
);

notificationSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
