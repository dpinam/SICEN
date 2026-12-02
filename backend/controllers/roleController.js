const Role = require('../models/Role');
const asyncHandler = require('../utils/asyncHandler');

/**
 * GET /api/roles (RF-002): roles disponibles para asignar a colaboradores.
 */
const listRoles = asyncHandler(async (req, res) => {
  const roles = await Role.find().sort({ name: 1 });
  res.json(roles.map((r) => ({ id: r._id, name: r.name, description: r.description, permissions: r.permissions })));
});

module.exports = { listRoles };
