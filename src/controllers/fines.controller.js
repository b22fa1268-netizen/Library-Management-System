const Fine = require('../models/fine.model');

async function getUserFines(req, res, next) {
  try {
    const user_id = req.user.id;
    
    const fines = await Fine.findByUserId(user_id);
    const totalUnpaid = await Fine.getUserTotalUnpaid(user_id);

    res.json({
      fines,
      total_unpaid: totalUnpaid
    });
  } catch (err) {
    next(err);
  }
}

async function getAllFines(req, res, next) {
  try {
    const fines = await Fine.findAll();
    const stats = await Fine.getStats();

    res.json({ fines, stats });
  } catch (err) {
    next(err);
  }
}

async function payFine(req, res, next) {
  try {
    const { id } = req.params;
    const user_id = req.user.id;

    const fine = await Fine.markAsPaid(id, user_id);
    if (!fine) {
      return res.status(404).json({ message: 'Fine not found or already paid' });
    }

    res.json({ message: 'Fine paid successfully', fine });
  } catch (err) {
    next(err);
  }
}

async function waiveFine(req, res, next) {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const fine = await Fine.waive(id, reason);
    if (!fine) {
      return res.status(404).json({ message: 'Fine not found' });
    }

    res.json({ message: 'Fine waived', fine });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getUserFines,
  getAllFines,
  payFine,
  waiveFine
};