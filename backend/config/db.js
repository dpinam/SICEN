const mongoose = require('mongoose');

/**
 * Establece la conexión con MongoDB Atlas usando Mongoose.
 * La cadena de conexión se toma de MONGODB_URI (ver .env.example).
 * Opcionalmente MONGODB_DB_NAME fuerza el nombre de la base de datos.
 */
async function connectDB(uri = process.env.MONGODB_URI, dbName = process.env.MONGODB_DB_NAME) {
  if (!uri) {
    throw new Error('MONGODB_URI no está definida. Copie .env.example como .env y complete la cadena de conexión.');
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, dbName ? { dbName } : {});
  console.log(`[SICEN] Conectado a MongoDB: ${mongoose.connection.name}`);

  mongoose.connection.on('error', (err) => {
    console.error('[SICEN] Error de conexión a MongoDB:', err.message);
  });
}

module.exports = connectDB;
