const pool = require('../config/db');
const bcrypt = require('bcrypt');

class User {
  static async create({ name, email, password, role = 'user' }) {
    const hashed = await bcrypt.hash(password, 10);
    const { rows } = await pool.query(
      'INSERT INTO users (name, email, password, role) VALUES ($1,$2,$3,$4) RETURNING id, name, email, role, created_at',
      [name, email, hashed, role]
    );
    return rows[0];
  }

  static async findByEmail(email) {
    const { rows } = await pool.query(
      'SELECT * FROM users WHERE email=$1',
      [email]
    );
    return rows[0];
  }

  static async findById(id) {
    const { rows } = await pool.query(
      'SELECT id, name, email, role, phone, profile_picture, is_active, last_login, created_at FROM users WHERE id=$1',
      [id]
    );
    return rows[0];
  }

  static async findAll() {
    const { rows } = await pool.query(
      'SELECT id, name, email, role, phone, is_active, last_login, created_at FROM users ORDER BY created_at DESC'
    );
    return rows;
  }

  static async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  static async updateById(id, updates) {
    const { name, email, role } = updates;
    const { rows } = await pool.query(
      `UPDATE users 
       SET name=COALESCE($1,name), 
           email=COALESCE($2,email), 
           role=COALESCE($3,role)
       WHERE id=$4 
       RETURNING id, name, email, role`,
      [name, email, role, id]
    );
    return rows[0];
  }

  static async updateLastLogin(id) {
    await pool.query(
      'UPDATE users SET last_login = NOW() WHERE id=$1',
      [id]
    );
  }

  static async deleteById(id) {
    await pool.query('DELETE FROM users WHERE id=$1', [id]);
  }
}

module.exports = User;