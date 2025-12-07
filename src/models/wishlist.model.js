const pool = require('../config/db');

class Wishlist {
  static async add(userId, bookId, notes) {
    const { rows } = await pool.query(
      'INSERT INTO wishlists (user_id, book_id, notes) VALUES ($1, $2, $3) RETURNING *',
      [userId, bookId, notes]
    );
    return rows[0];
  }

  static async getByUserId(userId) {
    const { rows } = await pool.query(`
      SELECT w.*, b.title, b.author, b.cover_image, b.isbn
      FROM wishlists w
      JOIN books b ON w.book_id = b.id
      WHERE w.user_id = $1
      ORDER BY w.created_at DESC
    `, [userId]);
    return rows;
  }

  static async remove(userId, bookId) {
    const { rows } = await pool.query(
      'DELETE FROM wishlists WHERE user_id=$1 AND book_id=$2 RETURNING *',
      [userId, bookId]
    );
    return rows[0];
  }

  static async exists(userId, bookId) {
    const { rows } = await pool.query(
      'SELECT * FROM wishlists WHERE user_id=$1 AND book_id=$2',
      [userId, bookId]
    );
    return rows.length > 0;
  }
}

module.exports = Wishlist;