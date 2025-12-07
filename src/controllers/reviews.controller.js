const Review = require('../models/review.model');

async function createReview(req, res, next) {
  try {
    const { book_id, rating, comment } = req.body;
    const user_id = req.user.id;

    if (!book_id || !rating) {
      return res.status(400).json({ message: 'Book ID and rating required' });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    // Check if user has borrowed this book
    const hasBorrowed = await Review.userHasBorrowedBook(user_id, book_id);
    if (!hasBorrowed) {
      return res.status(403).json({ 
        message: 'You can only review books you have borrowed' 
      });
    }

    const review = await Review.create({ book_id, user_id, rating, comment });
    res.status(201).json(review);
  } catch (err) {
    next(err);
  }
}

async function getBookReviews(req, res, next) {
  try {
    const { book_id } = req.params;
    
    const reviews = await Review.findByBookId(book_id);
    const stats = await Review.getBookStats(book_id);

    res.json({ reviews, stats });
  } catch (err) {
    next(err);
  }
}

async function getUserReviews(req, res, next) {
  try {
    const user_id = req.user.id;
    const reviews = await Review.findByUserId(user_id);
    res.json(reviews);
  } catch (err) {
    next(err);
  }
}

async function deleteReview(req, res, next) {
  try {
    const { id } = req.params;
    const user_id = req.user.id;

    const review = await Review.deleteById(id, user_id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found or unauthorized' });
    }

    res.json({ message: 'Review deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = { createReview, getBookReviews, getUserReviews, deleteReview };