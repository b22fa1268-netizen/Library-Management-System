const pool = require('../config/db');

class Book {
  static async create({ title, author, description, isbn, cover_image }) {
    const { rows } = await pool.query(
      `INSERT INTO books (title, author, description, isbn, cover_image) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING *`,
      [title, author, description, isbn, cover_image]
    );
    return rows[0];
  }

  static async findAll() {
    const { rows } = await pool.query(`
      SELECT b.*, 
             COALESCE(AVG(r.rating)::numeric(10,2), 0) as avg_rating,
             COUNT(DISTINCT r.id) as review_count
      FROM books b
      LEFT JOIN reviews r ON b.id = r.book_id
      GROUP BY b.id
      ORDER BY b.created_at DESC
    `);
    return rows;
  }

  static async findById(id) {
    const { rows } = await pool.query(`
      SELECT b.*, 
             COALESCE(AVG(r.rating)::numeric(10,2), 0) as avg_rating,
             COUNT(DISTINCT r.id) as review_count
      FROM books b
      LEFT JOIN reviews r ON b.id = r.book_id
      WHERE b.id = $1
      GROUP BY b.id
    `, [id]);
    return rows[0];
  }

  static async updateById(id, updates) {
    const { title, author, description, isbn, cover_image } = updates;
    const { rows } = await pool.query(
      `UPDATE books 
       SET title=COALESCE($1,title), 
           author=COALESCE($2,author), 
           description=COALESCE($3,description), 
           isbn=COALESCE($4,isbn), 
           cover_image=COALESCE($5,cover_image)
       WHERE id=$6 
       RETURNING *`,
      [title, author, description, isbn, cover_image, id]
    );
    return rows[0];
  }

  static async deleteById(id) {
    await pool.query('DELETE FROM books WHERE id=$1', [id]);
  }

  static async search(query) {
    const { rows } = await pool.query(`
      SELECT * FROM books 
      WHERE title ILIKE $1 OR author ILIKE $1 OR description ILIKE $1
      ORDER BY created_at DESC
    `, [`%${query}%`]);
    return rows;
  }

  static async findByCategory(categoryId) {
    const { rows } = await pool.query(`
      SELECT b.* 
      FROM books b
      JOIN book_categories bc ON b.id = bc.book_id
      WHERE bc.category_id = $1
      ORDER BY b.created_at DESC
    `, [categoryId]);
    return rows;
  }

  static async getCategories(bookId) {
    const { rows } = await pool.query(`
      SELECT c.* 
      FROM categories c
      JOIN book_categories bc ON c.id = bc.category_id
      WHERE bc.book_id = $1
    `, [bookId]);
    return rows;
  }

  static async isAvailable(bookId) {
    const { rows } = await pool.query(
      "SELECT * FROM borrows WHERE book_id=$1 AND status='borrowed'",
      [bookId]
    );
    return rows.length === 0;
  }
}

module.exports = Book;