const tripRepo    = require('../../../infrastructure/database/trip.repository');
const bookingRepo = require('../../../infrastructure/database/booking.repository');
const auditRepo   = require('../../../infrastructure/database/audit.repository');
const socket      = require('../../../infrastructure/realtime/socket.service');
const AppError    = require('../../../shared/errors/app-error');

const CANCELABLES = ['PUBLICADO', 'COMPLETO', 'EN_CURSO'];

// Igual que trips/cancel-trip.js pero sin restricción de dueño: un admin puede
// forzar la cancelación de cualquier viaje (disputas, abuso, incidentes).
const execute = async ({ tripId, adminId, motivo, descripcion }, meta = {}) => {
  const trip = await tripRepo.findById(tripId);
  if (!trip) throw new AppError('Viaje no encontrado', 404);

  if (!CANCELABLES.includes(trip.estado)) {
    throw new AppError(`No se puede cancelar un viaje en estado ${trip.estado}`, 400);
  }

  const bookings = await bookingRepo.findByTrip(tripId);
  const activas = bookings.filter((b) => ['PENDING', 'ACCEPTED'].includes(b.estado));
  const activasIds = activas.map((b) => b.id);

  await Promise.all(
    activasIds.map((id) => bookingRepo.update(id, { estado: 'CANCELLED' })),
  );

  await bookingRepo.createCancellation({
    tripId,
    canceladoPorId: adminId,
    motivo,
    descripcion:    descripcion || null,
    penalizacion:   0,
  });

  await tripRepo.update(tripId, { estado: 'CANCELADO' });
  await tripRepo.addHistory(tripId, 'CANCELADO', `[Admin] ${motivo}`, adminId);
  auditRepo.log(adminId, 'TRIP_CANCEL', meta);

  socket.emitToUsers([trip.driverId, ...activas.map((b) => b.passengerId)], 'trip:cancelled', { tripId, motivo });

  return { message: `Viaje cancelado por un administrador. ${activasIds.length} reserva(s) afectada(s).` };
};

module.exports = { execute };
