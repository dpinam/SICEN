/**
 * Envuelve un controlador async para que cualquier excepción llegue al
 * manejador centralizado de errores sin repetir try/catch en cada función.
 */
module.exports = function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
};
