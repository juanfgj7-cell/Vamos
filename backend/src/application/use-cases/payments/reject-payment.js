const paymentRepo = require('../../../infrastructure/database/payment.repository');
const socket      = require('../../../infrastructure/realtime/socket.service');
const AppError    = require('../../../shared/errors/app-error');

const execute = async ({ paymentId, driverId }) => {
  const payment = await paymentRepo.findById(paymentId);
  if (!payment) throw new AppError('Pago no encontrado', 404);
  if (payment.booking.trip.driver.id !== driverId) {
    throw new AppError('Solo el conductor del viaje puede marcar el pago como fallido', 403);
  }
  if (payment.estado !== 'PENDIENTE') {
    throw new AppError(`El pago ya está en estado ${payment.estado}`, 400);
  }

  const updated = await paymentRepo.update(paymentId, { estado: 'FALLIDO' });

  socket.emitToUser(payment.booking.passenger.id, 'payment:rejected', {
    paymentId, bookingId: payment.bookingId,
  });

  return updated;
};

module.exports = { execute };
