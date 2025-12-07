const pool = require('../config/db');

class ReadingProgress {
  static async create(userId, bookId, status = 'reading') {
    const started_at = status === 'reading' ? new Date() : null;
    const { rows } = await pool.query(
      `INSERT INTO reading_progress (user_id, book_id, status, started_at) 
       VALUES ($1, $2, $3, $4) 
       ON CONFLICT (user_id, book_id) 
       DO UPDATE SET status=$3, started_at=$4
       RETURNING *`,
      [userId, bookId, status, started_at]
    );
    return rows[0];
  }

  static async updateProgress(userId, bookId, currentPage, status) {
    const updates = { current_page: currentPage, status };
    
    if (status === 'completed' || status === 'dnf') {
      updates.finished_at = new Date();
    }

    const { rows } = await pool.query(
      `UPDATE reading_progress 
       SET current_page=$3, status=$4, finished_at=$5
       WHERE user_id=$1 AND book_id=$2 
       RETURNING *`,
      [userId, bookId, currentPage, status, updates.finished_at || null]
    );
    return rows[0];
  }

  static async getByUserId(userId, statusFilter) {
    let query = `
      SELECT rp.*, b.title, b.author, b.cover_image, b.pages
      FROM reading_progress rp
      JOIN books b ON rp.book_id = b.id
      WHERE rp.user_id = $1
    `;
    const params = [userId];

    if (statusFilter) {
      query += ' AND rp.status = $2';
      params.push(statusFilter);
    }

    query += ' ORDER BY rp.created_at DESC';

    const { rows } = await pool.query(query, params);
    return rows;
  }

  static async delete(userId, bookId) {
    await pool.query(
      'DELETE FROM reading_progress WHERE user_id=$1 AND book_id=$2',
      [userId, bookId]
    );
  }

  static async getStats(userId) {
    const { rows } = await pool.query(`
      SELECT 
        COUNT(CASE WHEN status='completed' THEN 1 END) as books_completed,
        COUNT(CASE WHEN status='reading' THEN 1 END) as currently_reading,
        COUNT(CASE WHEN status='want_to_read' THEN 1 END) as want_to_read
      FROM reading_progress
      WHERE user_id=$1
    `, [userId]);
    return rows[0];
  }
}

module.exports = ReadingProgress;