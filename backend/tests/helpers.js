/**
 * Utilidades compartidas por las pruebas de integración.
 *
 * Base de datos usada por las pruebas:
 *  - npm test           → MONGODB_URI_TEST o mongodb://127.0.0.1:27017 (MongoDB local)
 *  - npm run test:atlas → MONGODB_URI del .env (MongoDB Atlas)
 * Cada archivo de pruebas usa su propia base "sicen_test_<número de archivo>", que se
 * borra al iniciar; los datos reales (base "sicen") nunca se tocan.
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const request = require('supertest');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'secreto-de-pruebas';

const app = require('../app');
const User = require('../models/User');
const { upsertRoles } = require('../seed/seedHelpers');

const PASSWORD = 'Prueba#2026';

async function connectTestDb(testFile = 'general') {
  // Atlas limita el nombre de la base a 38 bytes: se usa solo el número del archivo (01, 02...).
  const dbName = `sicen_test_${require('path').basename(testFile).split(/[-.]/)[0].replace(/[^a-z0-9]/gi, '_')}`;
  const useAtlas = process.env.TEST_USE_ATLAS === '1';
  const uri = useAtlas
    ? process.env.MONGODB_URI
    : process.env.MONGODB_URI_TEST || 'mongodb://127.0.0.1:27017/sicen_test';
  if (!uri) throw new Error('No hay cadena de conexión para las pruebas (MONGODB_URI o MONGODB_URI_TEST)');
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, { dbName });
  await mongoose.connection.db.dropDatabase();
  await Promise.all(Object.values(mongoose.models).map((m) => m.syncIndexes()));
  return `${useAtlas ? 'MongoDB Atlas' : 'MongoDB local'} (${dbName})`;
}

async function disconnectTestDb() {
  await mongoose.connection.close();
}

/** Crea los roles y un usuario por rol; devuelve los usuarios creados. */
async function createBaseUsers() {
  const roles = await upsertRoles();
  const passwordHash = await bcrypt.hash(PASSWORD, 4);
  const make = (username, roleName) => User.create({
    username, fullName: username, email: `${username}@sicen.test`, passwordHash, roleId: roles[roleName]._id,
  });
  return {
    jefatura: await make('jefatura', 'Jefatura DAE'),
    tecnico: await make('tecnico', 'Técnico DAE'),
    tecnico2: await make('tecnico2', 'Técnico DAE'),
    director: await make('director', 'Director de Centro Educativo'),
    director2: await make('director2', 'Director de Centro Educativo'),
    supervisor: await make('supervisor', 'Supervisor de Centro Educativo'),
  };
}

async function login(username) {
  const res = await request(app).post('/api/auth/login').send({ email: `${username}@sicen.test`, password: PASSWORD });
  if (res.status !== 200) throw new Error(`No se pudo iniciar sesión como ${username}: ${res.status} ${res.body.message}`);
  return res.body.token;
}

/** Cliente HTTP autenticado: api(token).get('/api/...') */
function api(token) {
  const agent = request(app);
  const withAuth = (req) => (token ? req.set('Authorization', `Bearer ${token}`) : req);
  return {
    get: (url) => withAuth(agent.get(url)),
    post: (url) => withAuth(agent.post(url)),
    put: (url) => withAuth(agent.put(url)),
    patch: (url) => withAuth(agent.patch(url)),
    delete: (url) => withAuth(agent.delete(url)),
  };
}

module.exports = { app, connectTestDb, disconnectTestDb, createBaseUsers, login, api, PASSWORD };
