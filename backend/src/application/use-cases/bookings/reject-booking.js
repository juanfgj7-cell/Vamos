const tripRepo    = require('../../../infrastructure/database/trip.repository');
const bookingRepo = require('../../../infrastructure/database/booking.repository');
const socket      = require('../../../infrastructure/realtime/socket.service');
const AppError    = require('../../../shared/errors/app-error');

const execute = async ({ bookingId, driverId, motivo }) => {
  const booking = await bookingRepo.findById(bookingId);
  if (!booking) throw new AppError('Reserva no encontrada', 404);
  if (booking.estado !== 'PENDING') throw new AppError('Solo se pueden rechazar reservas en estado PENDING', 400);

  const trip = await tripRepo.findById(booking.tripId);
  if (!trip) throw new AppError('Viaje no encontrado', 404);
  if (trip.driverId !== driverId) throw new AppError('Solo el conductor puede rechazar reservas', 403);

  const updated = await bookingRepo.update(bookingId, { estado: 'REJECTED' });

  await tripRepo.addHistory(trip.id, 'PASAJERO_RECHAZADO',
    motivo || 'Reserva rechazada por el conductor', driverId, { bookingId });

  socket.emitToUser(booking.passengerId, 'booking:rejected', { bookingId, tripId: trip.id, motivo: motivo || null });

  return updated;
};

module.exports = { execute };
