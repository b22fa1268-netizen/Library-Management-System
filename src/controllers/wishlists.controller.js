const Wishlist = require('../models/wishlist.model');

exports.addToWishlist = async (req, res, next) => {
  try {
    const { book_id, notes } = req.body;
    const user_id = req.user.id;

    if (!book_id) {
      return res.status(400).json({ message: 'Book ID required' });
    }

    const exists = await Wishlist.exists(user_id, book_id);
    if (exists) {
      return res.status(400).json({ message: 'Book already in wishlist' });
    }

    const item = await Wishlist.add(user_id, book_id, notes);
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
};

exports.getWishlist = async (req, res, next) => {
  try {
    const user_id = req.user.id;
    const items = await Wishlist.getByUserId(user_id);
    res.json(items);
  } catch (err) {
    next(err);
  }
};

exports.removeFromWishlist = async (req, res, next) => {
  try {
    const { book_id } = req.params;
    const user_id = req.user.id;

    const item = await Wishlist.remove(user_id, book_id);
    if (!item) {
      return res.status(404).json({ message: 'Not in wishlist' });
    }

    res.json({ message: 'Removed from wishlist' });
  } catch (err) {
    next(err);
  }
};