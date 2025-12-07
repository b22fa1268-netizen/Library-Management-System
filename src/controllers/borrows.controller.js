const Borrow = require('../models/borrow.model');
const Book = require('../models/book.model');
const Fine = require('../models/fine.model');
const Reservation = require('../models/reservation.model');
const Notification = require('../models/notification.model');

exports.createBorrow = async (req, res, next) => {
  try {
    const { user_id, book_id, due_date } = req.body;
    const userId = req.user ? req.user.id : user_id;
    
    if (!userId || !book_id || !due_date) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // Check if book is available
    const isAvailable = await Book.isAvailable(book_id);
    if (!isAvailable) {
      return res.status(400).json({ message: "Book is currently borrowed" });
    }

    // Check user's unpaid fines
    const totalUnpaid = await Fine.getUserTotalUnpaid(userId);
    if (totalUnpaid > 10) {
      return res.status(403).json({ 
        message: "Cannot borrow books with more than $10 in unpaid fines" 
      });
    }

    const borrow = await Borrow.create({ 
      user_id: userId, 
      book_id, 
      due_date 
    });

    // Send notification
    const book = await Book.findById(book_id);
    if (book) {
      await Notification.notifyBorrowCreated(userId, book.title, due_date);
    }

    return res.status(201).json(borrow);
  } catch (err) {
    next(err);
  }
};

exports.getBorrows = async (req, res, next) => {
  try {
    const borrows = req.user.role === 'admin'
      ? await Borrow.findAll()
      : await Borrow.findByUserId(req.user.id);
      
    res.json(borrows);
  } catch (err) {
    next(err);
  }
};

exports.getBorrowById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const borrow = await Borrow.findById(id);
    
    if (!borrow) {
      return res.status(404).json({ message: "Borrow not found" });
    }
    
    res.json(borrow);
  } catch (err) {
    next(err);
  }
};

exports.updateBorrow = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { due_date, return_date, status } = req.body;
    
    const existingBorrow = await Borrow.findById(id);
    if (!existingBorrow) {
      return res.status(404).json({ message: "Borrow not found" });
    }

    const borrow = await Borrow.updateById(id, { due_date, return_date, status });

    // If book is returned, calculate fine and notify next in queue
    if (status === 'returned' || return_date) {
      // Calculate and create fine if overdue
      const fineCalc = Fine.calculateAmount(borrow.due_date, return_date);
      if (fineCalc) {
        const existingFine = await Fine.findByBorrowId(id);
        if (existingFine) {
          await Fine.updateByBorrowId(id, fineCalc.amount, fineCalc.reason);
        } else {
          await Fine.create({
            borrow_id: id,
            user_id: borrow.user_id,
            amount: fineCalc.amount,
            reason: fineCalc.reason
          });
        }
      }

      // Notify next person in reservation queue
      const nextReservation = await Reservation.findNextInQueue(borrow.book_id);
      if (nextReservation) {
        await Reservation.updateById(nextReservation.id, { 
          status: 'notified', 
          notified_at: new Date() 
        });
        
        const book = await Book.findById(borrow.book_id);
        if (book) {
          await Notification.notifyReservationReady(
            nextReservation.user_id, 
            book.title
          );
        }
      }

      // Notify user about return
      const book = await Book.findById(borrow.book_id);
      if (book) {
        await Notification.notifyBookReturned(borrow.user_id, book.title);
      }
    }

    return res.json(borrow);
  } catch (err) {
    next(err);
  }
};

exports.deleteBorrow = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const borrow = await Borrow.findById(id);
    if (!borrow) {
      return res.status(404).json({ message: "Borrow not found" });
    }

    await Borrow.deleteById(id);
    return res.json({ message: "Borrow deleted" });
  } catch (err) {
    next(err);
  }
};

exports.getOverdueBorrows = async (req, res, next) => {
  try {
    const borrows = await Borrow.findOverdue();
    res.json(borrows);
  } catch (err) {
    next(err);
  }
};