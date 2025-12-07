const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth.middleware');
const roleGuard = require('../middlewares/role.middleware');
const User = require('../models/user.model');

// GET current user
router.get('/me', auth, async (req, res, next) => {
  try {
    res.json(req.user);
  } catch (err) {
    next(err);
  }
});

// GET all users (Admin only)
router.get('/', auth, roleGuard(['admin']), async (req, res, next) => {
  try {
    const users = await User.findAll();
    res.json(users);
  } catch (err) {
    next(err);
  }
});

// GET user by ID (Admin only)
router.get('/:id', auth, roleGuard(['admin']), async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(user);
  } catch (err) {
    next(err);
  }
});

// UPDATE user (Admin only)
router.put('/:id', auth, roleGuard(['admin']), async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, email, role } = req.body;
    
    const user = await User.updateById(id, { name, email, role });
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(user);
  } catch (err) {
    next(err);
  }
});

// DELETE user (Admin only)
router.delete('/:id', auth, roleGuard(['admin']), async (req, res, next) => {
  try {
    const { id } = req.params;
    await User.deleteById(id);
    res.json({ message: 'User deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;