const pool = require('../config/db');

class Borrow {
  static async create({ user_id, book_id, due_date }) {
    const { rows } = await pool.query(
      `INSERT INTO borrows (user_id, book_id, borrow_date, due_date, status)
       VALUES ($1, $2, NOW(), $3, 'borrowed')
       RETURNING *`,
      [user_id, book_id, due_date]
    );
    return rows[0];
  }

  static async findAll() {
    const { rows } = await pool.query(`
      SELECT b.*, 
             u.email AS user_email, 
             u.name AS user_name, 
             bk.title AS book_title, 
             bk.author AS book_author,
             bk.cover_image
      FROM borrows b
      JOIN users u ON b.user_id = u.id
      JOIN books bk ON b.book_id = bk.id
      ORDER BY b.borrow_date DESC
    `);
    return rows;
  }

  static async findByUserId(userId) {
    const { rows } = await pool.query(`
      SELECT b.*, 
             bk.title, 
             bk.author, 
             bk.cover_image
      FROM borrows b
      JOIN books bk ON b.book_id = bk.id
      WHERE b.user_id=$1 
      ORDER BY b.borrow_date DESC
    `, [userId]);
    return rows;
  }

  static async findById(id) {
    const { rows } = await pool.query(`
      SELECT b.*, 
             u.name as user_name, 
             u.email as user_email,
             bk.title as book_title, 
             bk.author as book_author
      FROM borrows b
      JOIN users u ON b.user_id = u.id
      JOIN books bk ON b.book_id = bk.id
      WHERE b.id = $1
    `, [id]);
    return rows[0];
  }

  static async updateById(id, updates) {
    const { due_date, return_date, status } = updates;
    const { rows } = await pool.query(
      `UPDATE borrows 
       SET due_date = COALESCE($1, due_date), 
           return_date = COALESCE($2, return_date), 
           status = COALESCE($3, status) 
       WHERE id = $4 
       RETURNING *`,
      [due_date, return_date, status, id]
    );
    return rows[0];
  }

  static async deleteById(id) {
    await pool.query('DELETE FROM borrows WHERE id=$1', [id]);
  }

  static async findOverdue() {
    const { rows } = await pool.query(`
      SELECT b.*, 
             u.name as user_name, 
             u.email as user_email,
             bk.title as book_title,
             DATE_PART('day', NOW() - b.due_date) as days_overdue
      FROM borrows b
      JOIN users u ON b.user_id = u.id
      JOIN books bk ON b.book_id = bk.id
      WHERE b.status='borrowed' AND b.due_date < NOW()
      ORDER BY b.due_date ASC
    `);
    return rows;
  }

  static async findActiveBorrowByBook(bookId) {
    const { rows } = await pool.query(
      "SELECT * FROM borrows WHERE book_id=$1 AND status='borrowed'",
      [bookId]
    );
    return rows[0];
  }

  static async countUserActiveBorrows(userId) {
    const { rows } = await pool.query(
      "SELECT COUNT(*) as count FROM borrows WHERE user_id=$1 AND status='borrowed'",
      [userId]
    );
    return parseInt(rows[0].count);
  }
}

module.exports = Borrow;