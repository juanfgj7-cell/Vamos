const getMessagesUC = require('../../../application/use-cases/messages/get-messages');

const wrap = (fn) => async (req, res, next) => {
  try { await fn(req, res, next); } catch (err) { next(err); }
};

// GET /api/v1/messages/booking/:bookingId
const getByBooking = wrap(async (req, res) => {
  const messages = await getMessagesUC.execute({ bookingId: req.params.bookingId, userId: req.user.id });
  res.json({ success: true, data: messages });
});

module.exports = { getByBooking };
