const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth.middleware');
const { createReview, getBookReviews, getUserReviews, deleteReview } = require('../controllers/reviews.controller');

router.post('/', auth, createReview);
router.get('/book/:book_id', getBookReviews);
router.get('/my-reviews', auth, getUserReviews);
router.delete('/:id', auth, deleteReview);

module.exports = router;