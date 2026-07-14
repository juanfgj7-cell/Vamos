const bookingRepo = require('../../../infrastructure/database/booking.repository');
const messageRepo = require('../../../infrastructure/database/message.repository');
const AppError    = require('../../../shared/errors/app-error');

const execute = async ({ bookingId, userId }) => {
  const booking = await bookingRepo.findById(bookingId);
  if (!booking) throw new AppError('Reserva no encontrada', 404);

  const esPasajero  = userId === booking.passenger.id;
  const esConductor = userId === booking.trip.driver.id;
  if (!esPasajero && !esConductor) throw new AppError('No participas en esta reserva', 403);

  return messageRepo.findByBooking(bookingId);
};

module.exports = { execute };
