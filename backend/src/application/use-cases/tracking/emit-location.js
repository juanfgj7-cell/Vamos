const tripRepo    = require('../../../infrastructure/database/trip.repository');
const bookingRepo = require('../../../infrastructure/database/booking.repository');
const socket      = require('../../../infrastructure/realtime/socket.service');
const AppError    = require('../../../shared/errors/app-error');

// Solo transmite la posición en vivo; no persiste nada (no hay historial de ubicaciones).
const execute = async ({ tripId, driverId, lat, lng }) => {
  if (typeof lat !== 'number' || typeof lng !== 'number') {
    throw new AppError('Coordenadas inválidas', 400);
  }

  const trip = await tripRepo.findLite(tripId);
  if (!trip) throw new AppError('Viaje no encontrado', 404);
  if (trip.driverId !== driverId) throw new AppError('Solo el conductor puede transmitir su ubicación', 403);
  if (trip.estado !== 'EN_CURSO') throw new AppError('El viaje no está en curso', 400);

  const passengerIds = await bookingRepo.findAcceptedPassengerIds(tripId);
  socket.emitToUsers(passengerIds, 'trip:location', { tripId, lat, lng });
};

module.exports = { execute };
