/**
 * Script de semilla: crea o actualiza los cuatro roles base del sistema.
 * Uso: npm run seed:roles
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const { upsertRoles } = require('./seedHelpers');

(async () => {
  await connectDB();
  const roles = await upsertRoles();
  Object.keys(roles).forEach((name) => console.log(`[SICEN] Rol listo: ${name}`));
  console.log('[SICEN] Semilla de roles completada.');
  await mongoose.connection.close();
})().catch((err) => {
  console.error('[SICEN] Error al ejecutar la semilla de roles:', err.message);
  process.exit(1);
});
