const express = require('express');
const router = express.Router();
const { signup, login, verifyLoginOTP, resendOTP } = require('../controllers/auth.controller');

// User signup
router.post('/signup', signup);

// STEP 1: Login - sends OTP to email
router.post('/login', login);

// STEP 2: Verify OTP - returns JWT token
router.post('/verify-otp', verifyLoginOTP);

// Resend OTP if needed
router.post('/resend-otp', resendOTP);

module.exports = router;