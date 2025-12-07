const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth.middleware');
const wishlists = require('../controllers/wishlists.controller');

router.post('/', auth, wishlists.addToWishlist);
router.get('/', auth, wishlists.getWishlist);
router.delete('/:book_id', auth, wishlists.removeFromWishlist);

module.exports = router;