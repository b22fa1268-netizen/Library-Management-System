const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth.middleware');
const roleGuard = require('../middlewares/role.middleware');
const {
  createCategory,
  getAllCategories,
  getBooksByCategory,
  addCategoryToBook,
  removeCategoryFromBook,
  deleteCategory
} = require('../controllers/categories.controller');

router.post('/', auth, roleGuard(['admin']), createCategory);
router.get('/', getAllCategories);
router.get('/:id/books', getBooksByCategory);
router.post('/assign', auth, roleGuard(['admin']), addCategoryToBook);
router.delete('/:book_id/:category_id', auth, roleGuard(['admin']), removeCategoryFromBook);
router.delete('/:id', auth, roleGuard(['admin']), deleteCategory);

module.exports = router;