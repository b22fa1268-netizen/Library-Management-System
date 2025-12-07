const pool = require('../config/db');

class Reservation {
  static async create({ book_id, user_id, expires_at }) {
    const { rows } = await pool.query(
      `INSERT INTO reservations (book_id, user_id, expires_at)
       VALUES ($1, $2, $3) RETURNING *`,
      [book_id, user_id, expires_at]
    );
    return rows[0];
  }

  static async findByUserId(userId) {
    const { rows } = await pool.query(`
      SELECT r.*, b.title, b.author, b.cover_image
      FROM reservations r
      JOIN books b ON r.book_id = b.id
      WHERE r.user_id = $1
      ORDER BY r.created_at DESC
    `, [userId]);
    return rows;
  }

  static async findAll() {
    const { rows } = await pool.query(`
      SELECT r.*, 
             b.title as book_title, 
             u.name as user_name, 
             u.email as user_email
      FROM reservations r
      JOIN books b ON r.book_id = b.id
      JOIN users u ON r.user_id = u.id
      ORDER BY r.created_at DESC
    `);
    return rows;
  }

  static async findById(id) {
    const { rows } = await pool.query(
      'SELECT * FROM reservations WHERE id=$1',
      [id]
    );
    return rows[0];
  }

  static async updateById(id, updates) {
    const { status, notified_at } = updates;
    const { rows } = await pool.query(
      `UPDATE reservations 
       SET status=COALESCE($1, status),
           notified_at=COALESCE($2, notified_at)
       WHERE id=$3 
       RETURNING *`,
      [status, notified_at, id]
    );
    return rows[0];
  }

  static async cancelById(id, userId) {
    const { rows } = await pool.query(
      "UPDATE reservations SET status='cancelled' WHERE id=$1 AND user_id=$2 RETURNING *",
      [id, userId]
    );
    return rows[0];
  }

  static async findPendingByBook(bookId) {
    const { rows } = await pool.query(
      "SELECT * FROM reservations WHERE book_id=$1 AND status='pending' ORDER BY created_at ASC",
      [bookId]
    );
    return rows;
  }

  static async findNextInQueue(bookId) {
    const { rows } = await pool.query(`
      SELECT r.*, u.email, u.name
      FROM reservations r
      JOIN users u ON r.user_id = u.id
      WHERE r.book_id=$1 AND r.status='pending'
      ORDER BY r.created_at ASC
      LIMIT 1
    `, [bookId]);
    return rows[0];
  }

  static async hasPendingReservation(userId, bookId) {
    const { rows } = await pool.query(
      "SELECT * FROM reservations WHERE book_id=$1 AND user_id=$2 AND status='pending'",
      [bookId, userId]
    );
    return rows.length > 0;
  }
}

module.exports = Reservation;