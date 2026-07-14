'use strict';

const router = require('express').Router();
const ctrl   = require('../controllers/vehicle.controller');
const { authenticate }  = require('../middlewares/auth.middleware');
const { vehicleUploader } = require('../../../infrastructure/storage/upload.middleware');
const { registerVehicleSchema, updateVehicleSchema, validate } = require('../../../shared/validators/vehicle.validator');
const limiter = require('../../../infrastructure/security/rate-limiter');

/**
 * @swagger
 * tags:
 *   name: Vehicles
 *   description: Gestión del vehículo del conductor
 */

/**
 * @swagger
 * /vehicles:
 *   post:
 *     tags: [Vehicles]
 *     summary: Registrar vehículo (solo uno por usuario)
 *     description: >
 *       Al registrar un vehículo se activan automáticamente los flags
 *       `canDrive` y `vehicleRegistered` en el perfil del usuario,
 *       lo que le permite publicar viajes.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             $ref: '#/components/schemas/RegisterVehicleRequest'
 *     responses:
 *       201:
 *         description: Vehículo registrado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data: { $ref: '#/components/schemas/Vehicle' }
 *       409:
 *         description: Ya tienes un vehículo registrado o la placa ya existe
 */
router.post(
  '/',
  authenticate,
  limiter.upload,
  vehicleUploader.single('foto'),
  validate(registerVehicleSchema),
  ctrl.register,
);

/**
 * @swagger
 * /vehicles/me:
 *   get:
 *     tags: [Vehicles]
 *     summary: Ver mi vehículo registrado
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Datos del vehículo
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data: { $ref: '#/components/schemas/Vehicle' }
 *       404:
 *         description: No tienes ningún vehículo registrado
 */
router.get('/me', authenticate, ctrl.getOwn);

/**
 * @swagger
 * /vehicles/me:
 *   put:
 *     tags: [Vehicles]
 *     summary: Actualizar datos del vehículo
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             $ref: '#/components/schemas/UpdateVehicleRequest'
 *     responses:
 *       200:
 *         description: Vehículo actualizado
 *       404:
 *         description: No tienes ningún vehículo registrado
 */
router.put(
  '/me',
  authenticate,
  limiter.upload,
  vehicleUploader.single('foto'),
  validate(updateVehicleSchema),
  ctrl.update,
);

/**
 * @swagger
 * /vehicles/me:
 *   delete:
 *     tags: [Vehicles]
 *     summary: Eliminar vehículo (soft delete)
 *     description: Bloqueado si tienes viajes activos o en curso.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Vehículo eliminado correctamente
 *       409:
 *         description: No puedes eliminar el vehículo con viajes activos
 */
router.delete('/me', authenticate, ctrl.remove);

/**
 * @swagger
 * /vehicles/{id}:
 *   get:
 *     tags: [Vehicles]
 *     summary: Ver datos del vehículo de un conductor (público)
 *     description: Usado en la vista de detalle del viaje para mostrar el vehículo del conductor.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Datos del vehículo
 *       404:
 *         description: Vehículo no encontrado
 */
router.get('/:id', ctrl.getById);

module.exports = router;
