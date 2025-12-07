const OTP = require('../models/otp.model');
const { sendOTP } = require('../services/mailer.service');

async function sendCode(req, res, next) {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ message: 'Email required' });
    }

    const code = OTP.generateCode();
    const expiresAt = OTP.getExpiryTime(5); // 5 minutes

    await OTP.create(email, code, expiresAt);
    
    // Send email (or log to console if email not configured)
    try {
      await sendOTP(email, code);
    } catch (emailErr) {
      console.log('Email not sent, OTP code:', code);
    }

    return res.json({ message: 'OTP sent' });
  } catch (err) {
    next(err);
  }
}

async function verifyCode(req, res, next) {
  try {
    const { email, code } = req.body;
    
    if (!email || !code) {
      return res.status(400).json({ message: 'Email and code required' });
    }

    const otpRecord = await OTP.findLatest(email, code);
    
    if (!otpRecord) {
      return res.status(400).json({ message: 'Invalid code' });
    }

    if (OTP.isExpired(otpRecord.expires_at)) {
      return res.status(400).json({ message: 'Code expired' });
    }

    // Clean up used OTP codes
    await OTP.deleteByEmail(email);

    return res.json({ message: 'Verified' });
  } catch (err) {
    next(err);
  }
}

module.exports = { sendCode, verifyCode };