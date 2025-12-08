const User = require('../models/user.model');
const OTP = require('../models/otp.model');
const jwt = require('jsonwebtoken');
const { sendOTP } = require('../services/mailer.service');

async function signup(req, res, next) {
  try {
    const { name, email, password, role } = req.body;
    
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const user = await User.create({ name, email, password, role });
    res.status(201).json(user);
  } catch (err) {
    next(err);
  }
}

// STEP 1: Login - Send OTP
async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ message: 'Missing email or password' });
    }

    // Verify user credentials
    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isValidPassword = await User.verifyPassword(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate and send OTP
    const code = OTP.generateCode();
    const expiresAt = OTP.getExpiryTime(5); // 5 minutes

    await OTP.create(email, code, expiresAt);
    
    // Send OTP via email
    try {
      await sendOTP(email, code);
      console.log(`OTP sent to ${email}: ${code}`); // For development
    } catch (emailErr) {
      console.log(`Email failed, OTP code for ${email}: ${code}`);
    }

    res.json({ 
      message: 'OTP sent to your email',
      email: email // Return email so frontend knows where OTP was sent
    });
  } catch (err) {
    next(err);
  }
}

// STEP 2: Verify OTP and Get Token
async function verifyLoginOTP(req, res, next) {
  try {
    const { email, code } = req.body;
    
    if (!email || !code) {
      return res.status(400).json({ message: 'Email and OTP code required' });
    }

    // Check OTP
    const otpRecord = await OTP.findLatest(email, code);
    
    if (!otpRecord) {
      return res.status(400).json({ message: 'Invalid OTP code' });
    }

    if (OTP.isExpired(otpRecord.expires_at)) {
      return res.status(400).json({ message: 'OTP code expired' });
    }

    // OTP is valid - get user and generate token
    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, role: user.role }, 
      process.env.JWT_SECRET, 
      { expiresIn: '1d' }
    );

    // Clean up used OTP codes
    await OTP.deleteByEmail(email);

    // Update last login
    await User.updateLastLogin(user.id);

    res.json({ 
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    next(err);
  }
}

// Resend OTP (optional - if user didn't receive)
async function resendOTP(req, res, next) {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ message: 'Email required' });
    }

    // Verify email exists
    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(404).json({ message: 'Email not found' });
    }

    // Generate new OTP
    const code = OTP.generateCode();
    const expiresAt = OTP.getExpiryTime(5);

    await OTP.create(email, code, expiresAt);
    
    try {
      await sendOTP(email, code);
      console.log(`OTP resent to ${email}: ${code}`);
    } catch (emailErr) {
      console.log(`Email failed, OTP code for ${email}: ${code}`);
    }

    res.json({ message: 'OTP resent to your email' });
  } catch (err) {
    next(err);
  }
}

module.exports = { signup, login, verifyLoginOTP, resendOTP };