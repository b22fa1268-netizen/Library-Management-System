const { saveLog } = require('../services/logger.service');

function errorHandler(err, req, res, next){
  console.error(err);
  // save log async
  saveLog({ errorType: err.name || 'Error', message: err.message, endpoint: req.originalUrl, userId: req.user ? req.user.id : null })
    .catch(e => console.error('Failed to save log', e));
  res.status(500).json({ message: 'Internal Server Error' });
}
module.exports = errorHandler;
