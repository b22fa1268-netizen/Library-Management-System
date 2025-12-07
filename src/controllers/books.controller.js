const Book = require('../models/book.model');

async function getAll(req, res, next) {
  try {
    const { search } = req.query;
    
    const books = search 
      ? await Book.search(search)
      : await Book.findAll();
      
    res.json(books);
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const { id } = req.params;
    const book = await Book.findById(id);
    
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // Get categories for this book
    const categories = await Book.getCategories(id);
    book.categories = categories;
    
    res.json(book);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const { title, author, description, isbn } = req.body;
    
    if (!title) {
      return res.status(400).json({ message: 'Title is required' });
    }

    const cover_image = req.file ? `/uploads/${req.file.filename}` : null;
    
    const book = await Book.create({
      title,
      author,
      description,
      isbn,
      cover_image
    });
    
    res.status(201).json(book);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const { id } = req.params;
    const { title, author, description, isbn } = req.body;
    
    const existingBook = await Book.findById(id);
    if (!existingBook) {
      return res.status(404).json({ message: 'Book not found' });
    }

    const cover_image = req.file ? `/uploads/${req.file.filename}` : undefined;
    
    const book = await Book.updateById(id, {
      title,
      author,
      description,
      isbn,
      cover_image
    });
    
    res.json(book);
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const { id } = req.params;
    
    const book = await Book.findById(id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    await Book.deleteById(id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = { getAll, getById, create, update, remove };