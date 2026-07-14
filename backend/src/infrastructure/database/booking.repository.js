const prisma = require('./prisma.client');

const BOOKING_INCLUDE = {
  passenger:    { select: { id: true, firstName: true, lastName: true, avatar: true, phone: true } },
  paradaOrigen: { select: { id: true, orden: true, ciudad: true, direccion: true } },
  paradaDestino:{ select: { id: true, orden: true, ciudad: true, direccion: true } },
  trip: {
    select: {
      id: true, ciudadOrigen: true, ciudadDestino: true,
      fechaSalida: true, estado: true, precioPorAsiento: true,
      driver: { select: { id: true, firstName: true, lastName: true, avatar: true } },
    },
  },
};

// ── CRUD ──────────────────────────────────────
const create = (data) => prisma.booking.create({ data, include: BOOKING_INCLUDE });

const findById = (id) => prisma.booking.findUnique({ where: { id }, include: BOOKING_INCLUDE });

const update = (id, data) => prisma.booking.update({ where: { id }, data, include: BOOKING_INCLUDE });

// ── Consultas por viaje ───────────────────────
const findByTrip = (tripId) =>
  prisma.booking.findMany({ where: { tripId }, include: BOOKING_INCLUDE, orderBy: { createdAt: 'asc' } });

const findActiveByTrip = (tripId) =>
  prisma.booking.findMany({
    where:   { tripId, estado: { in: ['PENDING', 'ACCEPTED'] } },
    include: { paradaOrigen: true, paradaDestino: true },
  });

const findByTripAndPassenger = (tripId, passengerId) =>
  prisma.booking.findFirst({ where: { tripId, passengerId, estado: { notIn: ['CANCELLED', 'REJECTED'] } } });

// IDs de pasajeros con reserva aceptada (destinatarios del tracking en vivo)
const findAcceptedPassengerIds = async (tripId) => {
  const bookings = await prisma.booking.findMany({
    where:  { tripId, estado: 'ACCEPTED' },
    select: { passengerId: true },
  });
  return bookings.map((b) => b.passengerId);
};

// ── Consultas por pasajero ────────────────────
const findByPassenger = (passengerId) =>
  prisma.booking.findMany({
    where:   { passengerId },
    include: BOOKING_INCLUDE,
    orderBy: { createdAt: 'desc' },
  });

// ── Cancelación ───────────────────────────────
const createCancellation = (data) => prisma.cancellation.create({ data });

// ── Pasajeros agrupados por estado ───────────
const getPassengersList = async (tripId) => {
  const bookings = await prisma.booking.findMany({
    where:   { tripId },
    include: {
      passenger:    { select: { id: true, firstName: true, lastName: true, avatar: true, phone: true } },
      paradaOrigen: { select: { ciudad: true, orden: true } },
      paradaDestino:{ select: { ciudad: true, orden: true } },
    },
    orderBy: { createdAt: 'asc' },
  });

  return {
    aceptados:   bookings.filter((b) => b.estado === 'ACCEPTED'),
    pendientes:  bookings.filter((b) => b.estado === 'PENDING'),
    rechazados:  bookings.filter((b) => b.estado === 'REJECTED'),
    cancelados:  bookings.filter((b) => b.estado === 'CANCELLED'),
    completados: bookings.filter((b) => b.estado === 'COMPLETED'),
  };
};

// ── Admin: supervisión ─────────────────────────
const findAllAdmin = ({ estado, page = 1, limit = 20 }) =>
  prisma.booking.findMany({
    where:   { ...(estado ? { estado } : {}) },
    include: BOOKING_INCLUDE,
    orderBy: { createdAt: 'desc' },
    skip:    (page - 1) * limit,
    take:    limit,
  });

const countAllAdmin = ({ estado }) =>
  prisma.booking.count({ where: { ...(estado ? { estado } : {}) } });

module.exports = {
  create, findById, update,
  findByTrip, findActiveByTrip, findByTripAndPassenger, findAcceptedPassengerIds,
  findByPassenger, createCancellation, getPassengersList,
  findAllAdmin, countAllAdmin,
};
