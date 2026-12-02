const express = require('express');
const c = require('../controllers/reportController');
const { requireAuth } = require('../middlewares/authMiddleware');
const { requirePermission } = require('../middlewares/permissionMiddleware');

const router = express.Router();

router.get('/', requireAuth, requirePermission('reports:view'), c.getReport); // RF-015
router.get('/export', requireAuth, requirePermission('reports:view'), c.exportReport); // RF-016

module.exports = router;
