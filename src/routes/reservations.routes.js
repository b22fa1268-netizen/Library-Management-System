const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth.middleware');
const roleGuard = require('../middlewares/role.middleware');
const {
  createReservation,
  getUserReservations,
  getAllReservations,
  updateReservation,
  cancelReservation
} = require('../controllers/reservations.controller');

router.post('/', auth, createReservation);
router.get('/', auth, getUserReservations);
router.get('/all', auth, roleGuard(['admin']), getAllReservations);
router.put('/:id', auth, updateReservation);
router.delete('/:id', auth, cancelReservation);

module.exports = router;