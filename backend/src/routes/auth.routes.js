const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');

router.post('/login/admin', authController.loginAdmin);
router.get('/verify', authController.verifyToken);

module.exports = router;