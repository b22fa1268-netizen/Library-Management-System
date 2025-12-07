const pool = require('../config/db');

const FINE_PER_DAY = 0.50;

class Fine {
  static async create({ borrow_id, user_id, amount, reason }) {
    const { rows } = await pool.query(
      `INSERT INTO fines (borrow_id, user_id, amount, reason)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [borrow_id, user_id, amount, reason]
    );
    return rows[0];
  }

  static async findByUserId(userId) {
    const { rows } = await pool.query(`
      SELECT f.*, b.book_id, bk.title as book_title
      FROM fines f
      JOIN borrows b ON f.borrow_id = b.id
      JOIN books bk ON b.book_id = bk.id
      WHERE f.user_id = $1
      ORDER BY f.created_at DESC
    `, [userId]);
    return rows;
  }

  static async getUserTotalUnpaid(userId) {
    const { rows } = await pool.query(
      "SELECT SUM(amount) as total FROM fines WHERE user_id=$1 AND status='unpaid'",
      [userId]
    );
    return parseFloat(rows[0].total || 0);
  }

  static async findAll() {
    const { rows } = await pool.query(`
      SELECT f.*, 
             u.name as user_name, 
             u.email as user_email,
             bk.title as book_title
      FROM fines f
      JOIN users u ON f.user_id = u.id
      JOIN borrows b ON f.borrow_id = b.id
      JOIN books bk ON b.book_id = bk.id
      ORDER BY f.created_at DESC
    `);
    return rows;
  }

  static async getStats() {
    const { rows } = await pool.query(`
      SELECT 
        SUM(CASE WHEN status='unpaid' THEN amount ELSE 0 END) as total_unpaid,
        SUM(CASE WHEN status='paid' THEN amount ELSE 0 END) as total_paid,
        COUNT(CASE WHEN status='unpaid' THEN 1 END) as count_unpaid
      FROM fines
    `);
    return rows[0];
  }

  static async findByBorrowId(borrowId) {
    const { rows } = await pool.query(
      'SELECT * FROM fines WHERE borrow_id=$1',
      [borrowId]
    );
    return rows[0];
  }

  static async updateByBorrowId(borrowId, amount, reason) {
    const { rows } = await pool.query(
      `UPDATE fines SET amount=$1, reason=$2 WHERE borrow_id=$3 RETURNING *`,
      [amount, reason, borrowId]
    );
    return rows[0];
  }

  static async markAsPaid(id, userId) {
    const { rows } = await pool.query(
      `UPDATE fines SET status='paid', paid_at=NOW()
       WHERE id=$1 AND user_id=$2 AND status='unpaid'
       RETURNING *`,
      [id, userId]
    );
    return rows[0];
  }

  static async waive(id, reason) {
    const { rows } = await pool.query(
      `UPDATE fines SET status='waived', reason=COALESCE($2, reason)
       WHERE id=$1 RETURNING *`,
      [id, reason]
    );
    return rows[0];
  }

  static calculateAmount(dueDate, returnDate) {
    const due = new Date(dueDate);
    const returned = returnDate ? new Date(returnDate) : new Date();
    
    if (returned <= due) return null;
    
    const daysLate = Math.ceil((returned - due) / (1000 * 60 * 60 * 24));
    return {
      amount: daysLate * FINE_PER_DAY,
      daysLate,
      reason: `${daysLate} days late`
    };
  }
}

module.exports = Fine;