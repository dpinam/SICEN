const mongoose = require('mongoose');

/**
 * Verifica que el parámetro de ruta indicado sea un ObjectId válido antes de
 * consultar la base de datos; si no lo es, responde 400.
 */
module.exports = function validateObjectId(param = 'id') {
  return (req, res, next) => {
    if (!mongoose.Types.ObjectId.isValid(req.params[param])) {
      return res.status(400).json({ message: 'Identificador inválido' });
    }
    return next();
  };
};
