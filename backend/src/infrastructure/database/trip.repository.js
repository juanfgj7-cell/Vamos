const prisma = require('./prisma.client');

// Incluye todas las relaciones necesarias para mostrar un viaje completo
const TRIP_FULL_INCLUDE = {
  driver:  { select: { id: true, firstName: true, lastName: true, avatar: true, canDrive: true, driverVerified: true } },
  vehicle: true,
  config:  true,
  paradas: { orderBy: { orden: 'asc' } },
  bookings: {
    where:   { estado: { in: ['PENDING', 'ACCEPTED'] } },
    include: { passenger: { select: { id: true, firstName: true, lastName: true, avatar: true } } },
  },
};

const TRIP_LIST_INCLUDE = {
  driver:  { select: { id: true, firstName: true, lastName: true, avatar: true } },
  vehicle: { select: { id: true, marca: true, modelo: true, tipo: true, capacidadPasajeros: true, foto: true } },
  config:  true,
  paradas: { orderBy: { orden: 'asc' } },
  _count:  { select: { bookings: true } },
};

// ── CRUD ──────────────────────────────────────
const create = (data) => prisma.trip.create({ data, include: TRIP_LIST_INCLUDE });

const findById = (id) =>
  prisma.trip.findFirst({ where: { id, deletedAt: null }, include: TRIP_FULL_INCLUDE });

// Consulta liviana (sin includes) para validaciones de alta frecuencia, ej. tracking en vivo
const findLite = (id) =>
  prisma.trip.findFirst({ where: { id, deletedAt: null }, select: { id: true, driverId: true, estado: true } });

const update = (id, data) =>
  prisma.trip.update({ where: { id }, data, include: TRIP_LIST_INCLUDE });

const softDelete = (id) =>
  prisma.trip.update({ where: { id }, data: { deletedAt: new Date(), estado: 'CANCELADO' } });

// ── Búsqueda ──────────────────────────────────
const search = ({ ciudadOrigen, ciudadDestino, fecha, minAsientos = 1, page = 1, limit = 20 }) => {
  const where = {
    deletedAt: null,
    estado:    'PUBLICADO',
    asientosDisponibles: { gte: minAsientos },
    ...(ciudadOrigen  ? { ciudadOrigen:  { contains: ciudadOrigen,  mode: 'insensitive' } } : {}),
    ...(ciudadDestino ? { ciudadDestino: { contains: ciudadDestino, mode: 'insensitive' } } : {}),
    ...(fecha ? {
      fechaSalida: {
        gte: new Date(fecha),
        lt:  new Date(new Date(fecha).setDate(new Date(fecha).getDate() + 1)),
      },
    } : {}),
  };

  return prisma.trip.findMany({
    where,
    include:  TRIP_LIST_INCLUDE,
    orderBy:  { fechaSalida: 'asc' },
    skip:     (page - 1) * limit,
    take:     limit,
  });
};

const countSearch = ({ ciudadOrigen, ciudadDestino, fecha, minAsientos = 1 }) => {
  const where = {
    deletedAt: null,
    estado:    'PUBLICADO',
    asientosDisponibles: { gte: minAsientos },
    ...(ciudadOrigen  ? { ciudadOrigen:  { contains: ciudadOrigen,  mode: 'insensitive' } } : {}),
    ...(ciudadDestino ? { ciudadDestino: { contains: ciudadDestino, mode: 'insensitive' } } : {}),
    ...(fecha ? {
      fechaSalida: {
        gte: new Date(fecha),
        lt:  new Date(new Date(fecha).setDate(new Date(fecha).getDate() + 1)),
      },
    } : {}),
  };
  return prisma.trip.count({ where });
};

const findByDriver = (driverId) =>
  prisma.trip.findMany({
    where:   { driverId, deletedAt: null },
    include: TRIP_LIST_INCLUDE,
    orderBy: { fechaSalida: 'desc' },
  });

// ── Admin: supervisión (todos los estados, incluye eliminados si se pide) ──
const findAllAdmin = ({ estado, page = 1, limit = 20 }) =>
  prisma.trip.findMany({
    where:   { ...(estado ? { estado } : {}) },
    include: TRIP_LIST_INCLUDE,
    orderBy: { createdAt: 'desc' },
    skip:    (page - 1) * limit,
    take:    limit,
  });

const countAllAdmin = ({ estado }) =>
  prisma.trip.count({ where: { ...(estado ? { estado } : {}) } });

// ── TripConfig ────────────────────────────────
const createConfig = (data) => prisma.tripConfig.create({ data });
const updateConfig = (tripId, data) => prisma.tripConfig.update({ where: { tripId }, data });

// ── TripStop ──────────────────────────────────
const createStops = (stops) => prisma.tripStop.createMany({ data: stops });
const findStop    = (id)    => prisma.tripStop.findUnique({ where: { id } });

// ── TripHistory ───────────────────────────────
const addHistory = (tripId, evento, descripcion, userId, metadata) =>
  prisma.tripHistory.create({
    data: {
      tripId,
      evento,
      descripcion: descripcion || null,
      userId:      userId || null,
      metadata:    metadata ? JSON.stringify(metadata) : null,
    },
  });

const findHistory = (tripId) =>
  prisma.tripHistory.findMany({
    where:   { tripId },
    orderBy: { fecha: 'asc' },
    include: { user: { select: { id: true, firstName: true, lastName: true } } },
  });

module.exports = {
  create, findById, findLite, update, softDelete,
  search, countSearch, findByDriver,
  findAllAdmin, countAllAdmin,
  createConfig, updateConfig,
  createStops, findStop,
  addHistory, findHistory,
};
