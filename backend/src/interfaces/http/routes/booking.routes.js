const router = require('express').Router();
const ctrl   = require('../controllers/booking.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { createBookingSchema, cancelBookingSchema, rejectBookingSchema, validate } = require('../../../shared/validators/booking.validator');

/**
 * @swagger
 * tags:
 *   name: Bookings
 *   description: Gestión de reservas de viajes
 */

/**
 * @swagger
 * /bookings:
 *   post:
 *     tags: [Bookings]
 *     summary: Solicitar reserva en un viaje
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateBookingRequest'
 *     responses:
 *       201:
 *         description: Reserva solicitada (en estado PENDING)
 *       400:
 *         description: Sin asientos disponibles o validación fallida
 *       409:
 *         description: Ya tienes una reserva activa en este viaje
 */
router.post('/', authenticate, validate(createBookingSchema), ctrl.create);

/**
 * @swagger
 * /bookings/me:
 *   get:
 *     tags: [Bookings]
 *     summary: Reservas del pasajero autenticado
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de reservas del pasajero
 */
router.get('/me', authenticate, ctrl.myBookings);

/**
 * @swagger
 * /bookings/{id}/accept:
 *   post:
 *     tags: [Bookings]
 *     summary: Aceptar reserva (solo conductor del viaje)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Reserva aceptada
 *       403:
 *         description: Solo el conductor puede aceptar
 */
router.post('/:id/accept', authenticate, ctrl.accept);

/**
 * @swagger
 * /bookings/{id}/reject:
 *   post:
 *     tags: [Bookings]
 *     summary: Rechazar reserva (solo conductor del viaje)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               motivo: { type: string }
 *     responses:
 *       200:
 *         description: Reserva rechazada
 */
router.post('/:id/reject', authenticate, validate(rejectBookingSchema), ctrl.reject);

/**
 * @swagger
 * /bookings/{id}/cancel:
 *   post:
 *     tags: [Bookings]
 *     summary: Cancelar reserva (pasajero o conductor)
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
 *         description: Reserva cancelada
 */
router.post('/:id/cancel', authenticate, validate(cancelBookingSchema), ctrl.cancel);

module.exports = router;
