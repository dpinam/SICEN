require('dotenv').config();

const connectDB = require('./config/db');
const app = require('./app');

const PORT = process.env.PORT || 4000;

if (!process.env.JWT_SECRET) {
  console.error('[SICEN] Falta la variable JWT_SECRET en el archivo .env (ver .env.example).');
  process.exit(1);
}

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`[SICEN] API escuchando en http://localhost:${PORT}/api`);
    });
  })
  .catch((err) => {
    console.error('[SICEN] No fue posible iniciar el servidor:', err.message);
    process.exit(1);
  });
