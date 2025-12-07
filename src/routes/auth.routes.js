const express = require('express');
const router = express.Router();
const { signup, login } = require('../controllers/auth.controller');
const { sendCode, verifyCode } = require('../controllers/otp.controller');

router.post('/signup', signup);
router.post('/login', login);
router.post('/otp/send', sendCode);
router.post('/otp/verify', verifyCode);

module.exports = router;
