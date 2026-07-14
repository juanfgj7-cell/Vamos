'use strict';

const vehicleRepo = require('../../../infrastructure/database/vehicle.repository');
const AppError    = require('../../../shared/errors/app-error');

/**
 * Actualiza los datos del vehículo del usuario autenticado.
 * Si se envía una nueva foto, el campo foto anterior queda obsoleto
 * (limpieza de archivo viejo está pendiente para un job de mantenimiento).
 */
const execute = async (userId, cambios) => {
  const vehicle = await vehicleRepo.findByUserId(userId);
  if (!vehicle) throw new AppError('No tienes ningún vehículo registrado', 404);

  // Si cambian la placa, verificar que no esté en uso por otro vehículo
  if (cambios.placa && cambios.placa.toUpperCase() !== vehicle.placa) {
    const enUso = await vehicleRepo.findByPlaca(cambios.placa);
    if (enUso) throw new AppError('La placa ya está registrada en el sistema.', 409);
  }

  const payload = {};
  if (cambios.marca)              payload.marca              = cambios.marca.trim();
  if (cambios.modelo)             payload.modelo             = cambios.modelo.trim();
  if (cambios.anio)               payload.anio               = cambios.anio;
  if (cambios.color)              payload.color              = cambios.color.trim();
  if (cambios.placa)              payload.placa              = cambios.placa;
  if (cambios.tipo)               payload.tipo               = cambios.tipo;
  if (cambios.capacidadPasajeros) payload.capacidadPasajeros = cambios.capacidadPasajeros;
  if (cambios.foto !== undefined)  payload.foto               = cambios.foto;

  return vehicleRepo.update(vehicle.id, payload);
};

module.exports = { execute };
