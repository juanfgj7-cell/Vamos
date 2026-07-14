const prisma = require('./prisma.client');

const RATING_INCLUDE = {
  rater: { select: { id: true, firstName: true, lastName: true, avatar: true } },
  rated: { select: { id: true, firstName: true, lastName: true, avatar: true } },
};

const create = (data) => prisma.rating.create({ data, include: RATING_INCLUDE });

const findByBooking = (bookingId) =>
  prisma.rating.findMany({ where: { bookingId }, include: RATING_INCLUDE });

const findByBookingAndRater = (bookingId, raterId) =>
  prisma.rating.findUnique({ where: { bookingId_raterId: { bookingId, raterId } } });

// Calificaciones recibidas por un usuario (para mostrar en su perfil)
const findByRated = (ratedId) =>
  prisma.rating.findMany({
    where:   { ratedId },
    include: RATING_INCLUDE,
    orderBy: { createdAt: 'desc' },
  });

// Calificaciones dadas por el usuario autenticado
const findByRater = (raterId) =>
  prisma.rating.findMany({
    where:   { raterId },
    include: RATING_INCLUDE,
    orderBy: { createdAt: 'desc' },
  });

const getAverageForUser = async (ratedId) => {
  const result = await prisma.rating.aggregate({
    where: { ratedId },
    _avg:  { puntuacion: true },
    _count: true,
  });
  return { promedio: result._avg.puntuacion, total: result._count };
};

module.exports = {
  create, findByBooking, findByBookingAndRater,
  findByRated, findByRater, getAverageForUser,
};
