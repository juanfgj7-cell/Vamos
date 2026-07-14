const tripRepo    = require('../../../infrastructure/database/trip.repository');
const bookingRepo = require('../../../infrastructure/database/booking.repository');
const AppError    = require('../../../shared/errors/app-error');

const execute = async (tripId, userId) => {
  const trip = await tripRepo.findById(tripId);
  if (!trip) throw new AppError('Viaje no encontrado', 404);
  if (trip.driverId !== userId) throw new AppError('Solo el conductor puede ver la lista de pasajeros', 403);

  return bookingRepo.getPassengersList(tripId);
};

module.exports = { execute };
