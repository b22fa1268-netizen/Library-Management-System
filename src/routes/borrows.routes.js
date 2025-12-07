const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth.middleware');
const roleGuard = require('../middlewares/role.middleware');
const borrows = require('../controllers/borrows.controller');

router.post('/', auth, borrows.createBorrow);
router.get('/', auth, borrows.getBorrows);
router.get('/overdue', auth, roleGuard(['admin']), borrows.getOverdueBorrows);
router.get('/:id', auth, borrows.getBorrowById);
router.put('/:id', auth, borrows.updateBorrow);
router.delete('/:id', auth, borrows.deleteBorrow);

module.exports = router;