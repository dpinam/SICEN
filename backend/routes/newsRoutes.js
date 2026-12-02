const express = require('express');
const c = require('../controllers/newsController');
const { requireAuth } = require('../middlewares/authMiddleware');
const { requirePermission } = require('../middlewares/permissionMiddleware');
const validateObjectId = require('../middlewares/validateObjectId');

const router = express.Router();
const manage = [requireAuth, requirePermission('news:manage')];

router.get('/', requireAuth, c.listNews); // RF-021
router.get('/:id', requireAuth, validateObjectId(), c.getNews); // RF-021
router.post('/', ...manage, c.createNews); // RF-021
router.put('/:id', ...manage, validateObjectId(), c.updateNews); // RF-021
router.delete('/:id', ...manage, validateObjectId(), c.deleteNews); // RF-021

module.exports = router;
