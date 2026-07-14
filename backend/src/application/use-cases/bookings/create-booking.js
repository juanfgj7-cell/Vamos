const tripRepo    = require('../../../infrastructure/database/trip.repository');
const bookingRepo = require('../../../infrastructure/database/booking.repository');
const auditRepo   = require('../../../infrastructure/database/audit.repository');
const pricing     = require('../../../infrastructure/services/pricing.service');
const socket      = require('../../../infrastructure/realtime/socket.service');
const AppError    = require('../../../shared/errors/app-error');

/**
 * Algoritmo de disponibilidad para tramos:
 * Dos reservas se solapan si sus rangos de órdenes se intersecan.
 * Se comprueba contra reservas en estado ACCEPTED (las PENDING no bloquean aún).
 */
const verificarDisponibilidad = (bookingsActivas, origenOrden, destinoOrden, asientosSolicitados, totalAsientos) => {
  let asientosOcupados = 0;

  for (const b of bookingsActivas) {
    const bOrigen  = b.paradaOrigen?.orden  ?? 0;
    const bDestino = b.paradaDestino?.orden ?? Infinity;

    const solapan = Math.max(origenOrden, bOrigen) < Math.min(destinoOrden, bDestino);
    if (solapan) asientosOcupados += b.asientos;
  }

  return (asientosOcupados + asientosSolicitados) <= totalAsientos;
};

const execute = async ({
  tripId, passengerId, asientos = 1,
  paradaOrigenId, paradaDestinoId,
}, meta = {}) => {

  const trip = await tripRepo.findById(tripId);
  if (!trip)                          throw new AppError('Viaje no encontrado', 404);
  if (trip.estado !== 'PUBLICADO')    throw new AppError('El viaje no está disponible para reservas', 400);
  if (trip.driverId === passengerId)  throw new AppError('El conductor no puede reservar su propio viaje', 400);

  // Evitar reserva duplicada activa
  const existente = await bookingRepo.findByTripAndPassenger(tripId, passengerId);
  if (existente) throw new AppError('Ya tienes una reserva activa en este viaje', 409);

  // Resolver paradas del tramo
  let paradaOrigen  = null;
  let paradaDestino = null;

  if (paradaOrigenId)  paradaOrigen  = await tripRepo.findStop(paradaOrigenId);
  if (paradaDestinoId) paradaDestino = await tripRepo.findStop(paradaDestinoId);

  if (paradaOrigenId && !paradaOrigen)   throw new AppError('Parada de origen no encontrada', 404);
  if (paradaDestinoId && !paradaDestino) throw new AppError('Parada de destino no encontrada', 404);

  // Validar coherencia del tramo
  const origenOrden  = paradaOrigen?.orden  ?? 0;
  const destinoOrden = paradaDestino?.orden ?? (trip.paradas.length - 1);
  if (origenOrden >= destinoOrden) throw new AppError('La parada de origen debe ser anterior al destino', 400);

  // Verificar disponibilidad contra reservas ACCEPTED en el tramo
  const bookingsActivas = await bookingRepo.findActiveByTrip(tripId);
  const aceptadas = bookingsActivas.filter((b) => b.estado === 'ACCEPTED');
  const hayLugar  = verificarDisponibilidad(aceptadas, origenOrden, destinoOrden, asientos, trip.asientosTotal);
  if (!hayLugar) throw new AppError('No hay asientos disponibles para el tramo solicitado', 400);

  // Calcular precio del tramo
  const precioPorAsiento = pricing.calcularPrecioTramo(
    trip.precioPorAsiento, paradaOrigen, paradaDestino, trip.paradas.length,
  );
  const { totalPagado, comisionPlataforma, montoNeto } = pricing.calcular(precioPorAsiento, asientos);

  const booking = await bookingRepo.create({
    tripId,
    passengerId,
    paradaOrigenId:  paradaOrigenId  || null,
    paradaDestinoId: paradaDestinoId || null,
    asientos,
    precioPorAsiento,
    comisionPlataforma,
    montoNeto,
    totalPagado,
    estado: 'PENDING',
  });

  // Historial y auditoría
  await tripRepo.addHistory(tripId, 'PASAJERO_SOLICITADO',
    `Pasajero solicitó ${asientos} asiento(s)`, passengerId, { bookingId: booking.id });
  auditRepo.log(passengerId, 'TRIP_BOOK', meta);

  socket.emitToUser(trip.driverId, 'booking:created', {
    bookingId: booking.id, tripId, passengerId, asientos,
  });

  return booking;
};

module.exports = { execute };
