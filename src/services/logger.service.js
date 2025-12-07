const pool = require('../config/db');

async function saveLog({ errorType, message, endpoint, userId }){
  try{
    await pool.query('INSERT INTO logs (error_type, message, endpoint, user_id) VALUES ($1,$2,$3,$4)',
      [errorType, message, endpoint, userId || null]);
  }catch(e){
    console.error('logger.service.saveLog failed', e.message);
  }
}
module.exports = { saveLog };
