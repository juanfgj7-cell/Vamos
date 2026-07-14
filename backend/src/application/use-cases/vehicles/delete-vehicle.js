'use strict';

const vehicleRepo = require('../../../infrastructure/database/vehicle.repository');
const userRepo    = require('../../../infrastructure/database/user.repository');
const AppError    = require('../../../shared/errors/app-error');

/**
 * Elimina (soft delete) el vehículo del usuario.
 * Bloqueado si el conductor tiene viajes activos (PUBLICADO, COMPLETO o EN_CURSO).
 * Al eliminar: desactiva vehicleRegistered en el usuario.
 */
const execute = async (userId) => {
  const vehicle = await vehicleRepo.findByUserId(userId);
  if (!vehicle) throw new AppError('No tienes ningún vehículo registrado', 404);

  const tieneViajesActivos = await vehicleRepo.hasActiveTrips(userId);
  if (tieneViajesActivos) {
    throw new AppError(
      'No puedes eliminar tu vehículo mientras tienes viajes activos o en curso. ' +
      'Cancela o finaliza tus viajes primero.',
      409,
    );
  }

  await vehicleRepo.softDelete(vehicle.id);

  // El usuario ya no tiene vehículo registrado, pero conserva canDrive
  // (intención de manejar) para cuando registre uno nuevo
  await userRepo.update(userId, { vehicleRegistered: false });

  return { mensaje: 'Vehículo eliminado correctamente' };
};

module.exports = { execute };
