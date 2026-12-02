const bcrypt = require('bcryptjs');
const Role = require('../models/Role');
const User = require('../models/User');
const { ROLES } = require('./roleDefinitions');

const DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD || 'Demo#2026';

const DEMO_USERS = [
  { username: 'mfernandez', fullName: 'María Fernández', email: 'jefatura.dae@sicen.mep.go.cr', roleName: 'Jefatura DAE' },
  { username: 'caraya', fullName: 'Carlos Araya', email: 'tecnico.dae@sicen.mep.go.cr', roleName: 'Técnico DAE' },
  { username: 'arojas', fullName: 'Ana Rojas', email: 'director.centro@sicen.mep.go.cr', roleName: 'Director de Centro Educativo' },
  { username: 'lmora', fullName: 'Luis Mora', email: 'supervisor.centro@sicen.mep.go.cr', roleName: 'Supervisor de Centro Educativo' },
];

/**
 * Crea los roles base si no existen y actualiza su descripción y permisos
 * si ya existen (para que una base de datos antigua reciba los permisos nuevos).
 */
async function upsertRoles() {
  const result = {};
  for (const roleData of ROLES) {
    const role = await Role.findOneAndUpdate(
      { name: roleData.name },
      { $set: { description: roleData.description, permissions: roleData.permissions } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    result[role.name] = role;
  }
  return result;
}

/**
 * Crea las cuatro cuentas de demostración (una por rol) si no existen.
 */
async function upsertDemoUsers(roles) {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const users = {};
  for (const demo of DEMO_USERS) {
    const role = roles[demo.roleName];
    const user = await User.findOneAndUpdate(
      { email: demo.email },
      {
        $setOnInsert: { username: demo.username, email: demo.email, passwordHash, roleId: role._id, status: 'active' },
        $set: { fullName: demo.fullName },
      },
      { upsert: true, new: true }
    );
    users[demo.roleName] = user;
  }
  return users;
}

module.exports = { upsertRoles, upsertDemoUsers, DEMO_USERS, DEMO_PASSWORD };
