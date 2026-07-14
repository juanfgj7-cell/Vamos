const bookingRepo = require('../../../infrastructure/database/booking.repository');
const messageRepo = require('../../../infrastructure/database/message.repository');
const socket      = require('../../../infrastructure/realtime/socket.service');
const AppError    = require('../../../shared/errors/app-error');

const BLOQUEADOS = new Set(['CANCELLED', 'REJECTED']);

const execute = async ({ bookingId, senderId, contenido }) => {
  const texto = contenido?.trim();
  if (!texto) throw new AppError('El mensaje no puede estar vacío', 400);

  const booking = await bookingRepo.findById(bookingId);
  if (!booking) throw new AppError('Reserva no encontrada', 404);

  const driverId = booking.trip.driver.id;
  const esPasajero  = senderId === booking.passenger.id;
  const esConductor = senderId === driverId;
  if (!esPasajero && !esConductor) throw new AppError('No participas en esta reserva', 403);

  if (BLOQUEADOS.has(booking.estado)) {
    throw new AppError(`No se puede chatear en una reserva ${booking.estado.toLowerCase()}`, 400);
  }

  const message = await messageRepo.create({ bookingId, senderId, contenido: texto });

  const destinatarioId = esPasajero ? driverId : booking.passenger.id;
  socket.emitToUser(destinatarioId, 'chat:message', message);

  return message;
};

module.exports = { execute };
