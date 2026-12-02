/**
 * Ejecuta la misma suite de pruebas de integración contra MongoDB Atlas
 * (la cadena MONGODB_URI del archivo .env), usando bases de datos
 * separadas "sicen_test_*" para no tocar los datos reales del sistema.
 * Uso: npm run test:atlas
 */
const { spawnSync } = require('child_process');
const path = require('path');

const result = spawnSync(process.execPath, ['--test'], {
  cwd: path.join(__dirname, '..'),
  stdio: 'inherit',
  env: { ...process.env, TEST_USE_ATLAS: '1' },
});
process.exit(result.status === null ? 1 : result.status);
