const pool = require('../config/db');

class OTP {
  static async create(email, code, expiresAt) {
    await pool.query(
      'INSERT INTO otp_codes (email, code, expires_at, created_at) VALUES ($1, $2, $3, NOW())',
      [email, code, expiresAt]
    );
  }

  static async findLatest(email, code) {
    const { rows } = await pool.query(
      'SELECT * FROM otp_codes WHERE email=$1 AND code=$2 ORDER BY created_at DESC LIMIT 1',
      [email, code]
    );
    return rows[0];
  }

  static async deleteByEmail(email) {
    await pool.query('DELETE FROM otp_codes WHERE email=$1', [email]);
  }

  static generateCode() {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  static getExpiryTime(minutes = 5) {
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + minutes);
    return expiresAt;
  }

  static isExpired(expiresAt) {
    return new Date(expiresAt) < new Date();
  }
}

module.exports = OTP;