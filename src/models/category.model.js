const pool = require('../config/db');

class Category {
  static async create({ name, description }) {
    const { rows } = await pool.query(
      'INSERT INTO categories (name, description) VALUES ($1, $2) RETURNING *',
      [name, description]
    );
    return rows[0];
  }

  static async findAll() {
    const { rows } = await pool.query(`
      SELECT c.*, COUNT(bc.book_id) as book_count
      FROM categories c
      LEFT JOIN book_categories bc ON c.id = bc.category_id
      GROUP BY c.id
      ORDER BY c.name
    `);
    return rows;
  }

  static async findById(id) {
    const { rows } = await pool.query(
      'SELECT * FROM categories WHERE id=$1',
      [id]
    );
    return rows[0];
  }

  static async updateById(id, updates) {
    const { name, description } = updates;
    const { rows } = await pool.query(
      `UPDATE categories 
       SET name=COALESCE($1,name), 
           description=COALESCE($2,description)
       WHERE id=$3 
       RETURNING *`,
      [name, description, id]
    );
    return rows[0];
  }

  static async deleteById(id) {
    await pool.query('DELETE FROM categories WHERE id=$1', [id]);
  }

  static async addToBook(bookId, categoryId) {
    await pool.query(
      'INSERT INTO book_categories (book_id, category_id) VALUES ($1, $2)',
      [bookId, categoryId]
    );
  }

  static async removeFromBook(bookId, categoryId) {
    await pool.query(
      'DELETE FROM book_categories WHERE book_id=$1 AND category_id=$2',
      [bookId, categoryId]
    );
  }
}

module.exports = Category;