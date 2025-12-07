const Category = require('../models/category.model');
const Book = require('../models/book.model');

async function createCategory(req, res, next) {
  try {
    const { name, description } = req.body;
    
    if (!name) {
      return res.status(400).json({ message: 'Name is required' });
    }

    const category = await Category.create({ name, description });
    res.status(201).json(category);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(400).json({ message: 'Category already exists' });
    }
    next(err);
  }
}

async function getAllCategories(req, res, next) {
  try {
    const categories = await Category.findAll();
    res.json(categories);
  } catch (err) {
    next(err);
  }
}

async function getBooksByCategory(req, res, next) {
  try {
    const { id } = req.params;
    const books = await Book.findByCategory(id);
    res.json(books);
  } catch (err) {
    next(err);
  }
}

async function addCategoryToBook(req, res, next) {
  try {
    const { book_id, category_id } = req.body;
    
    if (!book_id || !category_id) {
      return res.status(400).json({ message: 'Book ID and Category ID required' });
    }

    await Category.addToBook(book_id, category_id);
    res.status(201).json({ message: 'Category added to book' });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(400).json({ message: 'Category already assigned to this book' });
    }
    next(err);
  }
}

async function removeCategoryFromBook(req, res, next) {
  try {
    const { book_id, category_id } = req.params;
    await Category.removeFromBook(book_id, category_id);
    res.json({ message: 'Category removed from book' });
  } catch (err) {
    next(err);
  }
}

async function deleteCategory(req, res, next) {
  try {
    const { id } = req.params;
    
    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    await Category.deleteById(id);
    res.json({ message: 'Category deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createCategory,
  getAllCategories,
  getBooksByCategory,
  addCategoryToBook,
  removeCategoryFromBook,
  deleteCategory
};