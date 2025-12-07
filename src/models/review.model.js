const pool = require('../config/db');

class Review {
  static async create({ book_id, user_id, rating, comment }) {
    const { rows } = await pool.query(
      `INSERT INTO reviews (book_id, user_id, rating, comment)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (book_id, user_id) 
       DO UPDATE SET rating=$3, comment=$4, updated_at=NOW()
       RETURNING *`,
      [book_id, user_id, rating, comment]
    );
    return rows[0];
  }

  static async findByBookId(bookId) {
    const { rows } = await pool.query(`
      SELECT r.*, u.name as user_name, u.email as user_email
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      WHERE r.book_id = $1
      ORDER BY r.created_at DESC
    `, [bookId]);
    return rows;
  }

  static async getBookStats(bookId) {
    const { rows } = await pool.query(
      `SELECT AVG(rating)::numeric(10,2) as avg_rating, 
              COUNT(*) as total_reviews 
       FROM reviews 
       WHERE book_id=$1`,
      [bookId]
    );
    return rows[0];
  }

  static async findByUserId(userId) {
    const { rows } = await pool.query(`
      SELECT r.*, b.title as book_title, b.author as book_author
      FROM reviews r
      JOIN books b ON r.book_id = b.id
      WHERE r.user_id = $1
      ORDER BY r.created_at DESC
    `, [userId]);
    return rows;
  }

  static async deleteById(id, userId) {
    const { rows } = await pool.query(
      'DELETE FROM reviews WHERE id=$1 AND user_id=$2 RETURNING *',
      [id, userId]
    );
    return rows[0];
  }

  static async userHasBorrowedBook(userId, bookId) {
    const { rows } = await pool.query(
      'SELECT * FROM borrows WHERE user_id=$1 AND book_id=$2',
      [userId, bookId]
    );
    return rows.length > 0;
  }
}

module.exports = Review;