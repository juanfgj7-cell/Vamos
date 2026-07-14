const tripRepo    = require('../../../infrastructure/database/trip.repository');
const bookingRepo = require('../../../infrastructure/database/booking.repository');
const socket      = require('../../../infrastructure/realtime/socket.service');
const AppError    = require('../../../shared/errors/app-error');

const execute = async ({ bookingId, driverId }) => {
  const booking = await bookingRepo.findById(bookingId);
  if (!booking) throw new AppError('Reserva no encontrada', 404);
  if (booking.estado !== 'PENDING') throw new AppError('La reserva no está en estado PENDING', 400);

  const trip = await tripRepo.findById(booking.tripId);
  if (!trip) throw new AppError('Viaje no encontrado', 404);
  if (trip.driverId !== driverId) throw new AppError('Solo el conductor puede aceptar reservas', 403);
  if (!['PUBLICADO', 'COMPLETO'].includes(trip.estado)) {
    throw new AppError('El viaje no acepta más reservas en su estado actual', 400);
  }

  // Re-verificar disponibilidad al momento de aceptar
  const origenOrden  = booking.paradaOrigen?.orden  ?? 0;
  const destinoOrden = booking.paradaDestino?.orden ?? (trip.paradas.length - 1);

  const bookingsActivas = await bookingRepo.findActiveByTrip(booking.tripId);
  const aceptadas = bookingsActivas.filter((b) => b.estado === 'ACCEPTED' && b.id !== bookingId);

  let asientosOcupados = 0;
  for (const b of aceptadas) {
    const bOrigen  = b.paradaOrigen?.orden  ?? 0;
    const bDestino = b.paradaDestino?.orden ?? Infinity;
    if (Math.max(origenOrden, bOrigen) < Math.min(destinoOrden, bDestino)) {
      asientosOcupados += b.asientos;
    }
  }

  if ((asientosOcupados + booking.asientos) > trip.asientosTotal) {
    throw new AppError('Ya no hay asientos disponibles para este tramo', 400);
  }

  // Aceptar reserva
  const updated = await bookingRepo.update(bookingId, { estado: 'ACCEPTED' });

  // Recalcular asientosDisponibles (global, conservador)
  const nuevosDisponibles = trip.asientosDisponibles - booking.asientos;
  const nuevoEstadoViaje  = nuevosDisponibles <= 0 ? 'COMPLETO' : 'PUBLICADO';
  await tripRepo.update(trip.id, {
    asientosDisponibles: Math.max(nuevosDisponibles, 0),
    estado: nuevoEstadoViaje,
  });

  await tripRepo.addHistory(trip.id, 'PASAJERO_ACEPTADO',
    `Reserva aceptada: ${booking.asientos} asiento(s)`, driverId, { bookingId });

  socket.emitToUser(booking.passengerId, 'booking:accepted', { bookingId, tripId: trip.id });

  return updated;
};

module.exports = { execute };
