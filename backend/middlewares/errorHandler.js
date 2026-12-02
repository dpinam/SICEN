const mongoose = require('mongoose');

/**
 * Manejo centralizado de errores. Traduce los errores de Mongoose/MongoDB a
 * códigos HTTP apropiados para que el frontend muestre mensajes claros:
 *  - ValidationError (esquema)      → 400
 *  - CastError (id con formato malo) → 400
 *  - Clave duplicada (11000)         → 409
 *  - HttpError lanzado por la lógica → su propio código
 *  - Cualquier otro                  → 500
 */
function notFound(req, res) {
  res.status(404).json({ message: 'Recurso no encontrado' });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof mongoose.Error.ValidationError) {
    const message = Object.values(err.errors).map((e) => e.message).join('. ');
    return res.status(400).json({ message });
  }
  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ message: `Valor inválido para "${err.path}"` });
  }
  if (err && err.code === 11000) {
    const field = Object.keys(err.keyValue || err.keyPattern || {}).join(', ') || 'campo único';
    return res.status(409).json({ message: `Ya existe un registro con el mismo valor de ${field}` });
  }
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'El cuerpo de la petición no es un JSON válido' });
  }

  const status = err.statusCode || 500;
  if (status >= 500) {
    console.error('[SICEN] Error interno:', err);
  }
  return res.status(status).json({ message: status >= 500 ? 'Error interno del servidor' : err.message });
}

module.exports = { notFound, errorHandler };
