const express = require('express');
const { listRoles } = require('../controllers/roleController');
const { requireAuth } = require('../middlewares/authMiddleware');
const { requirePermission } = require('../middlewares/permissionMiddleware');

const router = express.Router();

router.get('/', requireAuth, requirePermission('users:manage', 'notifications:send'), listRoles); // RF-002

module.exports = router;
