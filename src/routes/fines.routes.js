const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth.middleware');
const roleGuard = require('../middlewares/role.middleware');
const { getUserFines, getAllFines, payFine, waiveFine } = require('../controllers/fines.controller');

router.get('/', auth, getUserFines);
router.get('/all', auth, roleGuard(['admin']), getAllFines);
router.post('/:id/pay', auth, payFine);
router.post('/:id/waive', auth, roleGuard(['admin']), waiveFine);

module.exports = router;