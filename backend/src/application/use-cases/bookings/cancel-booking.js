const tripRepo    = require('../../../infrastructure/database/trip.repository');
const bookingRepo = require('../../../infrastructure/database/booking.repository');
const auditRepo   = require('../../../infrastructure/database/audit.repository');
const socket      = require('../../../infrastructure/realtime/socket.service');
const AppError    = require('../../../shared/errors/app-error');

const execute = async ({ bookingId, userId, motivo, descripcion }, meta = {}) => {
  const booking = await bookingRepo.findById(bookingId);
  if (!booking) throw new AppError('Reserva no encontrada', 404);

  const trip = await tripRepo.findById(booking.tripId);
  if (!trip) throw new AppError('Viaje no encontrado', 404);

  const esPassajero = booking.passengerId === userId;
  const esConductor = trip.driverId       === userId;
  if (!esPassajero && !esConductor) throw new AppError('No tienes permiso para cancelar esta reserva', 403);

  const CANCELABLES = ['PENDING', 'ACCEPTED'];
  if (!CANCELABLES.includes(booking.estado)) {
    throw new AppError(`La reserva no se puede cancelar en estado ${booking.estado}`, 400);
  }

  // Registrar cancelación
  await bookingRepo.createCancellation({
    bookingId,
    canceladoPorId: userId,
    motivo,
    descripcion:  descripcion || null,
    penalizacion: 0,
  });

  const updated = await bookingRepo.update(bookingId, { estado: 'CANCELLED' });

  // Si la reserva estaba ACCEPTED, devolver asientos al viaje
  if (booking.estado === 'ACCEPTED') {
    const nuevosDisponibles = Math.min(
      trip.asientosDisponibles + booking.asientos,
      trip.asientosTotal,
    );
    const nuevoEstado = nuevosDisponibles > 0 ? 'PUBLICADO' : trip.estado;
    await tripRepo.update(trip.id, { asientosDisponibles: nuevosDisponibles, estado: nuevoEstado });
  }

  await tripRepo.addHistory(trip.id, 'PASAJERO_CANCELADO', motivo, userId, { bookingId });
  auditRepo.log(userId, 'TRIP_CANCEL', meta);

  const contraparteId = esPassajero ? trip.driverId : booking.passengerId;
  socket.emitToUser(contraparteId, 'booking:cancelled', {
    bookingId, tripId: trip.id, motivo, canceladoPorId: userId,
  });

  return updated;
};

module.exports = { execute };
