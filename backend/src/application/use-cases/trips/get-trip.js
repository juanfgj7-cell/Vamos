const tripRepo  = require('../../../infrastructure/database/trip.repository');
const AppError  = require('../../../shared/errors/app-error');

const execute = async (tripId) => {
  const trip = await tripRepo.findById(tripId);
  if (!trip) throw new AppError('Viaje no encontrado', 404);
  return trip;
};

module.exports = { execute };
