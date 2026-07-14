'use strict';

const vehicleRepo = require('../../../infrastructure/database/vehicle.repository');
const AppError    = require('../../../shared/errors/app-error');

// Retorna el vehículo del usuario autenticado
const getOwn = async (userId) => {
  const vehicle = await vehicleRepo.findByUserId(userId);
  if (!vehicle) throw new AppError('No tienes ningún vehículo registrado', 404);
  return vehicle;
};

// Retorna cualquier vehículo por ID (para ver datos del conductor en un viaje)
const getById = async (vehicleId) => {
  const vehicle = await vehicleRepo.findById(vehicleId);
  if (!vehicle) throw new AppError('Vehículo no encontrado', 404);
  return vehicle;
};

module.exports = { getOwn, getById };
