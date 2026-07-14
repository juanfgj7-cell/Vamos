const router = require('express').Router();
const ctrl   = require('../controllers/trip.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { publishTripSchema, cancelTripSchema, updateStatusSchema, searchTripSchema, validate } = require('../../../shared/validators/trip.validator');

/**
 * @swagger
 * tags:
 *   name: Trips
 *   description: Gestión de viajes compartidos
 */

/**
 * @swagger
 * /trips:
 *   get:
 *     tags: [Trips]
 *     summary: Buscar viajes disponibles
 *     parameters:
 *       - in: query
 *         name: ciudadOrigen
 *         schema: { type: string }
 *       - in: query
 *         name: ciudadDestino
 *         schema: { type: string }
 *       - in: query
 *         name: fecha
 *         schema: { type: string, format: date }
 *         description: "Formato: YYYY-MM-DD"
 *       - in: query
 *         name: minAsientos
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *     responses:
 *       200:
 *         description: Lista de viajes disponibles
 */
router.get('/', validate(searchTripSchema), ctrl.list);

/**
 * @swagger
 * /trips/me:
 *   get:
 *     tags: [Trips]
 *     summary: Viajes publicados por el conductor autenticado
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de viajes del conductor
 */
router.get('/me', authenticate, ctrl.myTrips);

/**
 * @swagger
 * /trips:
 *   post:
 *     tags: [Trips]
 *     summary: Publicar un nuevo viaje
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PublishTripRequest'
 *     responses:
 *       201:
 *         description: Viaje publicado exitosamente
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       403:
 *         description: El usuario no tiene un vehículo registrado
 */
router.post('/', authenticate, validate(publishTripSchema), ctrl.publish);

/**
 * @swagger
 * /trips/{id}:
 *   get:
 *     tags: [Trips]
 *     summary: Obtener detalle completo de un viaje
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Detalle del viaje
 *       404:
 *         description: Viaje no encontrado
 */
router.get('/:id', ctrl.getOne);

/**
 * @swagger
 * /trips/{id}/status:
 *   patch:
 *     tags: [Trips]
 *     summary: Cambiar estado del viaje (conductor)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [estado]
 *             properties:
 *               estado:
 *                 type: string
 *                 enum: [EN_CURSO, FINALIZADO, CANCELADO]
 *     responses:
 *       200:
 *         description: Estado actualizado
 */
router.patch('/:id/status', authenticate, validate(updateStatusSchema), ctrl.updateStatus);

/**
 * @swagger
 * /trips/{id}/cancel:
 *   post:
 *     tags: [Trips]
 *     summary: Cancelar viaje (conductor)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [motivo]
 *             properties:
 *               motivo: { type: string }
 *               descripcion: { type: string }
 *     responses:
 *       200:
 *         description: Viaje cancelado
 */
router.post('/:id/cancel', authenticate, validate(cancelTripSchema), ctrl.cancel);

/**
 * @swagger
 * /trips/{id}/passengers:
 *   get:
 *     tags: [Trips]
 *     summary: Lista de pasajeros agrupados por estado (solo conductor)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: "{ aceptados, pendientes, rechazados, cancelados, completados }"
 */
router.get('/:id/passengers', authenticate, ctrl.passengers);

/**
 * @swagger
 * /trips/{id}/history:
 *   get:
 *     tags: [Trips]
 *     summary: Historial completo de eventos del viaje
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Lista de eventos
 */
router.get('/:id/history', ctrl.history);

module.exports = router;
