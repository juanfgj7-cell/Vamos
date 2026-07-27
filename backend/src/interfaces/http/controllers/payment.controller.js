const confirmPaymentUC = require('../../../application/use-cases/payments/confirm-payment');
const rejectPaymentUC  = require('../../../application/use-cases/payments/reject-payment');
const getPaymentUC     = require('../../../application/use-cases/payments/get-payment');
const chargePaymentUC  = require('../../../application/use-cases/payments/charge-payment');
const paymentRepo      = require('../../../infrastructure/database/payment.repository');

const wrap = (fn) => async (req, res, next) => {
  try { await fn(req, res, next); } catch (err) { next(err); }
};

// GET /api/v1/payments/booking/:bookingId
const getByBooking = wrap(async (req, res) => {
  const result = await getPaymentUC.execute({ bookingId: req.params.bookingId, userId: req.user.id });
  res.json({ success: true, data: result });
});

// GET /api/v1/payments/me — pagos hechos como pasajero
const myPayments = wrap(async (req, res) => {
  const payments = await paymentRepo.findByPassenger(req.user.id);
  res.json({ success: true, data: payments });
});

// GET /api/v1/payments/received — pagos recibidos como conductor
const receivedPayments = wrap(async (req, res) => {
  const payments = await paymentRepo.findByDriver(req.user.id);
  res.json({ success: true, data: payments });
});

// POST /api/v1/payments/:id/confirm
const confirm = wrap(async (req, res) => {
  const result = await confirmPaymentUC.execute({ paymentId: req.params.id, driverId: req.user.id });
  res.json({ success: true, data: result });
});

// POST /api/v1/payments/:id/reject
const reject = wrap(async (req, res) => {
  const result = await rejectPaymentUC.execute({ paymentId: req.params.id, driverId: req.user.id });
  res.json({ success: true, data: result });
});

// POST /api/v1/payments/:id/charge — cobro automático (tarjeta/transferencia) vía pasarela configurada
const charge = wrap(async (req, res) => {
  const result = await chargePaymentUC.execute({
    paymentId: req.params.id,
    passengerId: req.user.id,
    metodo: req.body.metodo,
  });
  res.json({ success: true, data: result });
});

module.exports = { getByBooking, myPayments, receivedPayments, confirm, reject, charge };
