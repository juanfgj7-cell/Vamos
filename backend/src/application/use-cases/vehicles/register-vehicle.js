'use strict';

const vehicleRepo = require('../../../infrastructure/database/vehicle.repository');
const userRepo    = require('../../../infrastructure/database/user.repository');
const auditRepo   = require('../../../infrastructure/database/audit.repository');
const AppError    = require('../../../shared/errors/app-error');

/**
 * Registra el vehículo del conductor.
 * Solo se permite un vehículo por usuario.
 * Al registrar, se activan las flags canDrive y vehicleRegistered en el usuario.
 */
const execute = async ({
  userId,
  marca, modelo, anio, color, placa,
  tipo, capacidadPasajeros, foto,
}, meta = {}) => {

  // Un usuario solo puede tener un vehículo activo
  const existing = await vehicleRepo.findByUserId(userId);
  if (existing) throw new AppError('Ya tienes un vehículo registrado. Elimínalo antes de registrar uno nuevo.', 409);

  // Verificar que la placa no esté en uso por otro usuario
  const placaEnUso = await vehicleRepo.findByPlaca(placa);
  if (placaEnUso) throw new AppError('La placa ya está registrada en el sistema.', 409);

  const vehicle = await vehicleRepo.create({
    userId,
    marca:              marca.trim(),
    modelo:             modelo.trim(),
    anio,
    color:              color.trim(),
    placa,
    tipo:               tipo || 'SEDAN',
    capacidadPasajeros,
    foto:               foto || null,
  });

  // Activar flags del conductor en el usuario
  await userRepo.update(userId, { canDrive: true, vehicleRegistered: true });

  auditRepo.log(userId, 'VEHICLE_REGISTER', meta);

  return vehicle;
};

module.exports = { execute };
