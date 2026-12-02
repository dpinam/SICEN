const express = require('express');
const c = require('../controllers/assignmentController');
const { requireAuth } = require('../middlewares/authMiddleware');
const { requirePermission } = require('../middlewares/permissionMiddleware');
const validateObjectId = require('../middlewares/validateObjectId');

const router = express.Router();
const manage = [requireAuth, requirePermission('assignments:manage')];

router.get('/', ...manage, c.listAssignments); // RF-020
router.post('/', ...manage, c.createAssignment); // RF-020
router.delete('/:id', ...manage, validateObjectId(), c.removeAssignment); // RF-020

module.exports = router;
