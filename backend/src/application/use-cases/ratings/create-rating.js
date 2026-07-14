const bookingRepo = require('../../../infrastructure/database/booking.repository');
const ratingRepo  = require('../../../infrastructure/database/rating.repository');
const AppError    = require('../../../shared/errors/app-error');

const execute = async ({ bookingId, raterId, puntuacion, comentario }) => {
  const booking = await bookingRepo.findById(bookingId);
  if (!booking) throw new AppError('Reserva no encontrada', 404);
  if (booking.estado !== 'COMPLETED') {
    throw new AppError('Solo se puede calificar una reserva ya completada', 400);
  }

  const driverId = booking.trip.driver.id;
  let ratedId;
  if (raterId === booking.passenger.id) {
    ratedId = driverId;
  } else if (raterId === driverId) {
    ratedId = booking.passenger.id;
  } else {
    throw new AppError('No participaste en esta reserva', 403);
  }

  const existing = await ratingRepo.findByBookingAndRater(bookingId, raterId);
  if (existing) throw new AppError('Ya calificaste esta reserva', 409);

  return ratingRepo.create({ bookingId, raterId, ratedId, puntuacion, comentario });
};

module.exports = { execute };
