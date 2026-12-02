const express = require('express');
const c = require('../controllers/centerController');
const { requireAuth } = require('../middlewares/authMiddleware');
const { requirePermission } = require('../middlewares/permissionMiddleware');
const validateObjectId = require('../middlewares/validateObjectId');

const router = express.Router();
const manage = [requireAuth, requirePermission('centers:manage')];

router.get('/', requireAuth, requirePermission('centers:manage', 'reports:view'), c.listCenters); // RF-020
router.post('/', ...manage, c.createCenter); // RF-020
router.get('/:id', ...manage, validateObjectId(), c.getCenter);
router.put('/:id', ...manage, validateObjectId(), c.updateCenter);
router.delete('/:id', ...manage, validateObjectId(), c.deleteCenter);

module.exports = router;
