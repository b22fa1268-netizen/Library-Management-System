const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth.middleware');
const reading = require('../controllers/readingProgress.controller');

router.post('/', auth, reading.startReading);
router.get('/', auth, reading.getMyReading);
router.get('/stats', auth, reading.getMyStats);
router.put('/:book_id', auth, reading.updateProgress);
router.delete('/:book_id', auth, reading.deleteProgress);

module.exports = router;