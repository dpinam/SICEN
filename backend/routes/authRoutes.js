const express = require('express');
const { register, login } = require('../controllers/authController');

const router = express.Router();

router.post('/register', register); // RF-001
router.post('/login', login); // RF-001

module.exports = router;
