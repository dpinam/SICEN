const express = require('express');
const c = require('../controllers/submissionController');
const { requireAuth } = require('../middlewares/authMiddleware');
const { requirePermission } = require('../middlewares/permissionMiddleware');
const validateObjectId = require('../middlewares/validateObjectId');

const router = express.Router();
const validate = [requireAuth, requirePermission('submissions:validate')];

router.get('/', requireAuth, requirePermission('submissions:validate', 'submissions:view'), c.listSubmissions); // RF-012
router.get('/my/:censusId', requireAuth, requirePermission('forms:fill'), validateObjectId('censusId'), c.getMySubmission); // RF-010
router.get('/:id', requireAuth, validateObjectId(), c.getSubmission);
router.put('/:id/responses', requireAuth, requirePermission('forms:fill'), validateObjectId(), c.saveResponses); // RF-010
router.post('/:id/submit', requireAuth, requirePermission('forms:submit'), validateObjectId(), c.submitSubmission); // RF-011
router.get('/:id/checks', ...validate, validateObjectId(), c.getChecks); // RF-012
router.patch('/:id/accept', ...validate, validateObjectId(), c.acceptSubmission); // RF-013
router.patch('/:id/return', ...validate, validateObjectId(), c.returnSubmission); // RF-014

module.exports = router;
