const express = require('express');
const c = require('../controllers/userController');
const { requireAuth } = require('../middlewares/authMiddleware');
const { requirePermission } = require('../middlewares/permissionMiddleware');
const validateObjectId = require('../middlewares/validateObjectId');

const router = express.Router();
const manage = [requireAuth, requirePermission('users:manage')];

router.get('/me', requireAuth, c.getProfile); // RF-001, RF-002
router.get('/', ...manage, c.listUsers); // RF-019
router.post('/', ...manage, c.createUser); // RF-019, RF-002
router.get('/:id', ...manage, validateObjectId(), c.getUser); // RF-019
router.put('/:id', ...manage, validateObjectId(), c.updateUser); // RF-019, RF-002
router.patch('/:id/status', ...manage, validateObjectId(), c.updateUserStatus); // RF-019
router.delete('/:id', ...manage, validateObjectId(), c.deleteUser); // RF-019

module.exports = router;
