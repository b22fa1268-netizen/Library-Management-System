const { Pool } = require('pg');
require('dotenv').config();
console.log('JWT_SECRET loaded:', process.env.JWT_SECRET ? 'YES ✓' : 'NO ✗');
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASS || 'Yx04310431', // Make sure this is a STRING
  database: process.env.DB_NAME || 'nandia'
});

module.exports = pool;