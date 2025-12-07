const express = require('express');
const router = express.Router();
const upload = require('../utils/upload');
const auth = require('../middlewares/auth.middleware');
const roleGuard = require('../middlewares/role.middleware');
const books = require('../controllers/books.controller');

router.get('/', books.getAll);
router.get('/:id', books.getById);
router.post('/', auth, roleGuard(['admin']), upload.single('cover'), books.create);
router.put('/:id', auth, roleGuard(['admin']), upload.single('cover'), books.update);
router.delete('/:id', auth, roleGuard(['admin']), books.remove);

module.exports = router;
