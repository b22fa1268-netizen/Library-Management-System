const pool = require('../config/db');

class Notification {
  static async create({ user_id, type, title, message }) {
    const { rows } = await pool.query(
      `INSERT INTO notifications (user_id, type, title, message)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [user_id, type, title, message]
    );
    return rows[0];
  }

  static async findByUserId(userId, limit = 50) {
    const { rows } = await pool.query(
      `SELECT * FROM notifications 
       WHERE user_id=$1 
       ORDER BY created_at DESC
       LIMIT $2`,
      [userId, limit]
    );
    return rows;
  }

  static async getUnreadCount(userId) {
    const { rows } = await pool.query(
      'SELECT COUNT(*) as count FROM notifications WHERE user_id=$1 AND is_read=false',
      [userId]
    );
    return parseInt(rows[0].count);
  }

  static async markAsRead(id, userId) {
    const { rows } = await pool.query(
      'UPDATE notifications SET is_read=true WHERE id=$1 AND user_id=$2 RETURNING *',
      [id, userId]
    );
    return rows[0];
  }

  static async markAllAsRead(userId) {
    await pool.query(
      'UPDATE notifications SET is_read=true WHERE user_id=$1 AND is_read=false',
      [userId]
    );
  }

  static async deleteById(id, userId) {
    const { rows } = await pool.query(
      'DELETE FROM notifications WHERE id=$1 AND user_id=$2 RETURNING *',
      [id, userId]
    );
    return rows[0];
  }

  // Helper methods for creating specific notification types
  static async notifyDueSoon(userId, bookTitle, dueDate) {
    return this.create({
      user_id: userId,
      type: 'due_soon',
      title: 'Book Due Soon',
      message: `"${bookTitle}" is due on ${new Date(dueDate).toLocaleDateString()}`
    });
  }

  static async notifyOverdue(userId, bookTitle) {
    return this.create({
      user_id: userId,
      type: 'overdue',
      title: 'Book Overdue',
      message: `"${bookTitle}" is overdue. Please return it to avoid fines.`
    });
  }

  static async notifyReservationReady(userId, bookTitle) {
    return this.create({
      user_id: userId,
      type: 'reservation_ready',
      title: 'Reserved Book Available',
      message: `"${bookTitle}" is now available for you to borrow!`
    });
  }

  static async notifyBorrowCreated(userId, bookTitle, dueDate) {
    return this.create({
      user_id: userId,
      type: 'borrow_created',
      title: 'Book Borrowed',
      message: `You borrowed "${bookTitle}". Due date: ${new Date(dueDate).toLocaleDateString()}`
    });
  }

  static async notifyBookReturned(userId, bookTitle) {
    return this.create({
      user_id: userId,
      type: 'book_returned',
      title: 'Book Returned',
      message: `You returned "${bookTitle}"`
    });
  }
}

module.exports = Notification;