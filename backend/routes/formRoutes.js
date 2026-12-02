const express = require('express');
const c = require('../controllers/formController');
const { requireAuth } = require('../middlewares/authMiddleware');
const { requirePermission } = require('../middlewares/permissionMiddleware');
const validateObjectId = require('../middlewares/validateObjectId');

const router = express.Router();
const manage = [requireAuth, requirePermission('forms:manage')];

router.get('/', ...manage, c.listForms); // RF-003
router.post('/', ...manage, c.createForm); // RF-003
router.get('/:id', ...manage, validateObjectId(), c.getForm); // RF-003, RF-004
router.put('/:id', ...manage, validateObjectId(), c.updateForm); // RF-004
router.delete('/:id', ...manage, validateObjectId(), c.deleteForm); // RF-005

module.exports = router;
