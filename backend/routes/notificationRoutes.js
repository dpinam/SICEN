const express = require('express');
const c = require('../controllers/notificationController');
const { requireAuth } = require('../middlewares/authMiddleware');
const { requirePermission } = require('../middlewares/permissionMiddleware');
const validateObjectId = require('../middlewares/validateObjectId');

const router = express.Router();

router.get('/', requireAuth, c.listMine); // RF-017
router.post('/', requireAuth, requirePermission('notifications:send'), c.sendNotification); // RF-017
router.patch('/read-all', requireAuth, c.markAllRead); // RF-017
router.patch('/:id/read', requireAuth, validateObjectId(), c.markRead); // RF-017
router.delete('/:id', requireAuth, validateObjectId(), c.removeMine); // RF-017

module.exports = router;
