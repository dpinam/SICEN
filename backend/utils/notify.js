const Notification = require('../models/Notification');

/**
 * Crea una notificación interna para uno o varios usuarios (RF-017).
 * Ignora destinatarios vacíos o repetidos.
 */
async function notifyUsers(userIds, { title, message, type = 'info' }) {
  const unique = [...new Set((userIds || []).filter(Boolean).map(String))];
  if (unique.length === 0) return [];
  return Notification.insertMany(unique.map((userId) => ({ userId, title, message, type })));
}

module.exports = { notifyUsers };
