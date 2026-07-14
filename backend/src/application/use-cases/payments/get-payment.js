const paymentRepo = require('../../../infrastructure/database/payment.repository');
const AppError    = require('../../../shared/errors/app-error');

const execute = async ({ bookingId, userId }) => {
  const payment = await paymentRepo.findByBooking(bookingId);
  if (!payment) throw new AppError('Pago no encontrado para esta reserva', 404);

  const esPasajero  = payment.booking.passenger.id === userId;
  const esConductor = payment.booking.trip.driver.id === userId;
  if (!esPasajero && !esConductor) {
    throw new AppError('No tienes acceso a este pago', 403);
  }

  return payment;
};

module.exports = { execute };
