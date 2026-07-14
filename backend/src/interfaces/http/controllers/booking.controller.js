const createBookingUC = require('../../../application/use-cases/bookings/create-booking');
const acceptBookingUC = require('../../../application/use-cases/bookings/accept-booking');
const rejectBookingUC = require('../../../application/use-cases/bookings/reject-booking');
const cancelBookingUC = require('../../../application/use-cases/bookings/cancel-booking');
const bookingRepo     = require('../../../infrastructure/database/booking.repository');

const wrap = (fn) => async (req, res, next) => {
  try { await fn(req, res, next); } catch (err) { next(err); }
};
const getMeta = (req) => ({
  ipAddress: req.ip || req.headers['x-forwarded-for']?.split(',')[0]?.trim(),
  userAgent: req.headers['user-agent'],
});

// POST /api/v1/bookings
const create = wrap(async (req, res) => {
  const result = await createBookingUC.execute(
    { ...req.body, passengerId: req.user.id },
    getMeta(req),
  );
  res.status(201).json({ success: true, data: result });
});

// GET /api/v1/bookings/me — reservas del usuario autenticado
const myBookings = wrap(async (req, res) => {
  const bookings = await bookingRepo.findByPassenger(req.user.id);
  res.json({ success: true, data: bookings });
});

// POST /api/v1/bookings/:id/accept
const accept = wrap(async (req, res) => {
  const result = await acceptBookingUC.execute({ bookingId: req.params.id, driverId: req.user.id });
  res.json({ success: true, data: result });
});

// POST /api/v1/bookings/:id/reject
const reject = wrap(async (req, res) => {
  const result = await rejectBookingUC.execute({
    bookingId: req.params.id,
    driverId:  req.user.id,
    motivo:    req.body.motivo,
  });
  res.json({ success: true, data: result });
});

// POST /api/v1/bookings/:id/cancel
const cancel = wrap(async (req, res) => {
  const result = await cancelBookingUC.execute({
    bookingId:   req.params.id,
    userId:      req.user.id,
    motivo:      req.body.motivo,
    descripcion: req.body.descripcion,
  }, getMeta(req));
  res.json({ success: true, data: result });
});

module.exports = { create, myBookings, accept, reject, cancel };
