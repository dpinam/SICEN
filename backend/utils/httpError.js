/**
 * Error HTTP con código de estado. Los controladores lanzan HttpError y el
 * manejador centralizado (middlewares/errorHandler.js) lo convierte en una
 * respuesta JSON { message } con el código correspondiente.
 */
class HttpError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

module.exports = HttpError;
