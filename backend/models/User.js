const mongoose = require('mongoose');

/**
 * Colección: users (RF-001, RF-019)
 * Relación por referencia: roleId -> roles.
 */
const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'El nombre de usuario es obligatorio'],
      unique: true,
      trim: true,
      minlength: [3, 'El nombre de usuario debe tener al menos 3 caracteres'],
      maxlength: [40, 'El nombre de usuario no puede superar 40 caracteres'],
    },
    fullName: {
      type: String,
      trim: true,
      maxlength: [100, 'El nombre completo no puede superar 100 caracteres'],
    },
    email: {
      type: String,
      required: [true, 'El correo electrónico es obligatorio'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'El correo electrónico no es válido'],
    },
    passwordHash: {
      type: String,
      required: true,
    },
    roleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Role',
      required: [true, 'El rol es obligatorio'],
    },
    status: {
      type: String,
      enum: { values: ['active', 'inactive'], message: 'Estado de usuario no válido' },
      default: 'active',
    },
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' } }
);

module.exports = mongoose.model('User', userSchema);
