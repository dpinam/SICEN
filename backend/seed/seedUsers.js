/**
 * Script de semilla: crea los roles (si faltan) y una cuenta de demostración
 * por rol. Es idempotente: se puede ejecutar varias veces sin duplicar datos.
 * Uso: npm run seed:users
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const { upsertRoles, upsertDemoUsers, DEMO_PASSWORD } = require('./seedHelpers');

(async () => {
  await connectDB();
  const roles = await upsertRoles();
  const users = await upsertDemoUsers(roles);
  Object.entries(users).forEach(([role, u]) => console.log(`[SICEN] Usuario demo listo: ${u.email} (${role})`));
  console.log(`\n[SICEN] Contraseña para todas las cuentas demo: ${DEMO_PASSWORD}\n`);
  await mongoose.connection.close();
})().catch((err) => {
  console.error('[SICEN] Error al ejecutar la semilla de usuarios:', err.message);
  process.exit(1);
});
