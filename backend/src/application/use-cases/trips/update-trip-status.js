const prisma    = require('../../../infrastructure/database/prisma.client');
const tripRepo  = require('../../../infrastructure/database/trip.repository');
const AppError  = require('../../../shared/errors/app-error');

// Transiciones de estado permitidas para el conductor
const TRANSITIONS = {
  PUBLICADO:  ['EN_CURSO', 'CANCELADO'],
  COMPLETO:   ['EN_CURSO', 'CANCELADO'],
  EN_CURSO:   ['FINALIZADO'],
  FINALIZADO: [],
  CANCELADO:  [],
};

const execute = async ({ tripId, userId, nuevoEstado }) => {
  const trip = await tripRepo.findById(tripId);
  if (!trip) throw new AppError('Viaje no encontrado', 404);
  if (trip.driverId !== userId) throw new AppError('Solo el conductor puede cambiar el estado', 403);

  const permitidos = TRANSITIONS[trip.estado] || [];
  if (!permitidos.includes(nuevoEstado)) {
    throw new AppError(
      `No se puede cambiar de ${trip.estado} a ${nuevoEstado}. Transiciones válidas: ${permitidos.join(', ') || 'ninguna'}`,
      400,
    );
  }

  await tripRepo.update(tripId, { estado: nuevoEstado });
  await tripRepo.addHistory(tripId, nuevoEstado, null, userId);

  // Al finalizar, completar todas las reservas ACCEPTED
  if (nuevoEstado === 'FINALIZADO') {
    await prisma.booking.updateMany({
      where: { tripId, estado: 'ACCEPTED' },
      data:  { estado: 'COMPLETED' },
    });
  }

  return tripRepo.findById(tripId);
};

module.exports = { execute };
