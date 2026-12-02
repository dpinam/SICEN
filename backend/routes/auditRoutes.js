const express = require('express');
const { listAuditLogs } = require('../controllers/auditController');
const { requireAuth } = require('../middlewares/authMiddleware');
const { requirePermission } = require('../middlewares/permissionMiddleware');

const router = express.Router();

router.get('/', requireAuth, requirePermission('audit:view'), listAuditLogs); // RF-018

module.exports = router;
