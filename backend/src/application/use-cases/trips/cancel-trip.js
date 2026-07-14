const tripRepo    = require('../../../infrastructure/database/trip.repository');
const bookingRepo = require('../../../infrastructure/database/booking.repository');
const auditRepo   = require('../../../infrastructure/database/audit.repository');
const socket      = require('../../../infrastructure/realtime/socket.service');
const AppError    = require('../../../shared/errors/app-error');

const execute = async ({ tripId, userId, motivo, descripcion }, meta = {}) => {
  const trip = await tripRepo.findById(tripId);
  if (!trip) throw new AppError('Viaje no encontrado', 404);
  if (trip.driverId !== userId) throw new AppError('Solo el conductor puede cancelar este viaje', 403);

  const CANCELABLES = ['PUBLICADO', 'COMPLETO'];
  if (!CANCELABLES.includes(trip.estado)) {
    throw new AppError(`No se puede cancelar un viaje en estado ${trip.estado}`, 400);
  }

  // Cancelar todas las reservas activas del viaje
  const bookings = await bookingRepo.findByTrip(tripId);
  const activas = bookings.filter((b) => ['PENDING', 'ACCEPTED'].includes(b.estado));
  const activasIds = activas.map((b) => b.id);

  // Marcar reservas como CANCELLED en paralelo
  await Promise.all(
    activasIds.map((id) => bookingRepo.update(id, { estado: 'CANCELLED' }))
  );

  // Registrar cancelación del viaje
  await bookingRepo.createCancellation({
    tripId,
    canceladoPorId: userId,
    motivo,
    descripcion:    descripcion || null,
    penalizacion:   0,
  });

  // Actualizar estado del viaje
  await tripRepo.update(tripId, { estado: 'CANCELADO' });

  // Historial y auditoría
  await tripRepo.addHistory(tripId, 'CANCELADO', motivo, userId);
  auditRepo.log(userId, 'TRIP_CANCEL', meta);

  socket.emitToUsers(activas.map((b) => b.passengerId), 'trip:cancelled', { tripId, motivo });

  return { message: `Viaje cancelado. ${activasIds.length} reserva(s) afectada(s).` };
};

module.exports = { execute };
