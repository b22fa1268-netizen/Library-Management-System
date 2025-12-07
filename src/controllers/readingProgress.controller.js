const ReadingProgress = require('../models/readingProgress.model');

exports.startReading = async (req, res, next) => {
  try {
    const { book_id, status } = req.body;
    const user_id = req.user.id;

    if (!book_id) {
      return res.status(400).json({ message: 'Book ID required' });
    }

    const progress = await ReadingProgress.create(user_id, book_id, status || 'reading');
    res.status(201).json(progress);
  } catch (err) {
    next(err);
  }
};

exports.updateProgress = async (req, res, next) => {
  try {
    const { book_id } = req.params;
    const { current_page, status } = req.body;
    const user_id = req.user.id;

    const progress = await ReadingProgress.updateProgress(
      user_id, 
      book_id, 
      current_page, 
      status
    );

    if (!progress) {
      return res.status(404).json({ message: 'Reading progress not found' });
    }

    res.json(progress);
  } catch (err) {
    next(err);
  }
};

exports.getMyReading = async (req, res, next) => {
  try {
    const user_id = req.user.id;
    const { status } = req.query; // ?status=reading, completed, etc.

    const items = await ReadingProgress.getByUserId(user_id, status);
    res.json(items);
  } catch (err) {
    next(err);
  }
};

exports.getMyStats = async (req, res, next) => {
  try {
    const user_id = req.user.id;
    const stats = await ReadingProgress.getStats(user_id);
    res.json(stats);
  } catch (err) {
    next(err);
  }
};

exports.deleteProgress = async (req, res, next) => {
  try {
    const { book_id } = req.params;
    const user_id = req.user.id;

    await ReadingProgress.delete(user_id, book_id);
    res.json({ message: 'Reading progress deleted' });
  } catch (err) {
    next(err);
  }
};