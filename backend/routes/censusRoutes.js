const express = require('express');
const c = require('../controllers/censusController');
const { requireAuth } = require('../middlewares/authMiddleware');
const { requirePermission } = require('../middlewares/permissionMiddleware');
const validateObjectId = require('../middlewares/validateObjectId');

const router = express.Router();
const manage = [requireAuth, requirePermission('census:manage')];

router.get('/', requireAuth, c.listCensuses); // RF-006 (los directores solo ven censos abiertos)
router.post('/', ...manage, c.createCensus); // RF-006
router.get('/:id', requireAuth, validateObjectId(), c.getCensus); // RF-006
router.put('/:id', ...manage, validateObjectId(), c.updateCensus); // RF-006
router.delete('/:id', ...manage, validateObjectId(), c.deleteCensus); // RF-006
router.patch('/:id/open', ...manage, validateObjectId(), c.openCensus); // RF-007
router.patch('/:id/pause', ...manage, validateObjectId(), c.pauseCensus); // RF-008
router.patch('/:id/close', ...manage, validateObjectId(), c.closeCensus); // RF-009

module.exports = router;
