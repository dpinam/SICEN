/**
 * Prueba de rendimiento básica de la API (Plan de Pruebas, PR-01 a PR-05).
 * Levanta la aplicación en un puerto local, carga los datos de ejemplo en una
 * base separada ("sicen_perf") y mide el tiempo de respuesta de los endpoints
 * más usados con varias peticiones concurrentes.
 *
 * Uso: npm run test:performance            (MongoDB local o MONGODB_URI_TEST)
 *      PERF_USE_ATLAS=1 npm run test:performance  (MongoDB Atlas del .env)
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
process.env.JWT_SECRET = process.env.JWT_SECRET || 'secreto-de-pruebas';

const http = require('http');
const mongoose = require('mongoose');
const app = require('../app');
const { seedSample } = require('../seed/seedSample');
const Census = require('../models/Census');

const TOTAL = Number(process.env.PERF_REQUESTS || 200);
const CONCURRENCY = Number(process.env.PERF_CONCURRENCY || 10);

function percentile(sorted, p) {
  return sorted[Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)];
}

async function run(baseUrl, name, path, token, method = 'GET', body) {
  const times = [];
  let errors = 0;
  let next = 0;
  const started = Date.now();
  async function worker() {
    while (next < TOTAL) {
      next += 1;
      const t0 = process.hrtime.bigint();
      const res = await fetch(baseUrl + path, {
        method,
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: body ? JSON.stringify(body) : undefined,
      });
      await res.arrayBuffer();
      times.push(Number(process.hrtime.bigint() - t0) / 1e6);
      if (!res.ok) errors += 1;
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  const elapsed = (Date.now() - started) / 1000;
  times.sort((a, b) => a - b);
  const avg = times.reduce((a, b) => a + b, 0) / times.length;
  return { name, requests: times.length, errors, avg: avg.toFixed(1), p95: percentile(times, 95).toFixed(1), max: times[times.length - 1].toFixed(1), rps: (times.length / elapsed).toFixed(0) };
}

(async () => {
  const useAtlas = process.env.PERF_USE_ATLAS === '1';
  const uri = useAtlas ? process.env.MONGODB_URI : process.env.MONGODB_URI_TEST || 'mongodb://127.0.0.1:27017';
  await mongoose.connect(uri, { dbName: 'sicen_perf' });
  await mongoose.connection.db.dropDatabase();
  await Promise.all(Object.values(mongoose.models).map((m) => m.syncIndexes()));
  await seedSample();
  const census = await Census.findOne();

  const server = http.createServer(app).listen(0);
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'jefatura.dae@sicen.mep.go.cr', password: process.env.SEED_DEMO_PASSWORD || 'Demo#2026' }),
  });
  const { token } = await loginRes.json();

  const results = [];
  results.push(await run(baseUrl, 'PR-01 POST /api/auth/login', '/api/auth/login', null, 'POST', {
    email: 'jefatura.dae@sicen.mep.go.cr', password: process.env.SEED_DEMO_PASSWORD || 'Demo#2026',
  }));
  results.push(await run(baseUrl, 'PR-02 GET /api/users/me', '/api/users/me', token));
  results.push(await run(baseUrl, 'PR-03 GET /api/censuses', '/api/censuses', token));
  results.push(await run(baseUrl, 'PR-04 GET /api/centers', '/api/centers', token));
  results.push(await run(baseUrl, 'PR-05 GET /api/reports', `/api/reports?censusId=${census._id}`, token));

  console.log(`\nBase de datos: ${useAtlas ? 'MongoDB Atlas' : 'MongoDB local'} · ${TOTAL} peticiones por endpoint · concurrencia ${CONCURRENCY}\n`);
  console.table(results);
  server.close();
  await mongoose.connection.db.dropDatabase();
  await mongoose.connection.close();
})().catch((err) => {
  console.error('Error en la prueba de rendimiento:', err);
  process.exit(1);
});
