'use strict';

const prisma = require('./prisma.client');

const ACTIVE_FILTER = { deletedAt: null };

const VEHICLE_INCLUDE = {
  user: {
    select: { id: true, firstName: true, lastName: true, avatar: true, driverVerified: true },
  },
};

// ── Lectura ────────────────────────────────────
const findByUserId = (userId) =>
  prisma.vehicle.findFirst({ where: { userId, ...ACTIVE_FILTER }, include: VEHICLE_INCLUDE });

const findById = (id) =>
  prisma.vehicle.findFirst({ where: { id, ...ACTIVE_FILTER }, include: VEHICLE_INCLUDE });

const findByPlaca = (placa) =>
  prisma.vehicle.findFirst({ where: { placa: placa.toUpperCase(), ...ACTIVE_FILTER } });

// ── Escritura ──────────────────────────────────
const create = (data) =>
  prisma.vehicle.create({ data: { ...data, placa: data.placa.toUpperCase() }, include: VEHICLE_INCLUDE });

const update = (id, data) => {
  const payload = { ...data };
  if (payload.placa) payload.placa = payload.placa.toUpperCase();
  return prisma.vehicle.update({ where: { id }, data: payload, include: VEHICLE_INCLUDE });
};

// Soft delete: marca deletedAt
const softDelete = (id) =>
  prisma.vehicle.update({ where: { id }, data: { deletedAt: new Date() } });

// Verifica si el conductor tiene viajes activos (PUBLICADO, EN_CURSO)
const hasActiveTrips = async (userId) => {
  const count = await prisma.trip.count({
    where: {
      driverId: userId,
      estado:   { in: ['PUBLICADO', 'COMPLETO', 'EN_CURSO'] },
      deletedAt: null,
    },
  });
  return count > 0;
};

module.exports = { findByUserId, findById, findByPlaca, create, update, softDelete, hasActiveTrips };
