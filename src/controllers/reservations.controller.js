const Reservation = require('../models/reservation.model');
const Book = require('../models/book.model');

async function createReservation(req, res, next) {
  try {
    const { book_id } = req.body;
    const user_id = req.user.id;

    if (!book_id) {
      return res.status(400).json({ message: 'Book ID required' });
    }

    // Check if book is available
    const isAvailable = await Book.isAvailable(book_id);
    if (isAvailable) {
      return res.status(400).json({ 
        message: 'Book is available, borrow it directly instead' 
      });
    }

    // Check if user already has a pending reservation
    const hasPending = await Reservation.hasPendingReservation(user_id, book_id);
    if (hasPending) {
      return res.status(400).json({ 
        message: 'You already have a pending reservation for this book' 
      });
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 3); // 3 days to claim

    const reservation = await Reservation.create({
      book_id,
      user_id,
      expires_at: expiresAt
    });

    res.status(201).json(reservation);
  } catch (err) {
    next(err);
  }
}

async function getUserReservations(req, res, next) {
  try {
    const user_id = req.user.id;
    const reservations = await Reservation.findByUserId(user_id);
    res.json(reservations);
  } catch (err) {
    next(err);
  }
}

async function getAllReservations(req, res, next) {
  try {
    const reservations = await Reservation.findAll();
    res.json(reservations);
  } catch (err) {
    next(err);
  }
}

async function updateReservation(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['pending', 'notified', 'fulfilled', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const reservation = await Reservation.findById(id);
    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    const updates = { status };
    if (status === 'notified') {
      updates.notified_at = new Date();
    }

    const updated = await Reservation.updateById(id, updates);
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

async function cancelReservation(req, res, next) {
  try {
    const { id } = req.params;
    const user_id = req.user.id;

    const reservation = await Reservation.cancelById(id, user_id);
    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    res.json({ message: 'Reservation cancelled' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createReservation,
  getUserReservations,
  getAllReservations,
  updateReservation,
  cancelReservation
};