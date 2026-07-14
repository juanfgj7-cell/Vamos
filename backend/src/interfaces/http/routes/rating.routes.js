const router = require('express').Router();
const ctrl   = require('../controllers/rating.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { createRatingSchema, validate } = require('../../../shared/validators/rating.validator');

/**
 * @swagger
 * tags:
 *   name: Ratings
 *   description: Calificaciones mutuas entre conductor y pasajero tras completar un viaje
 */

/**
 * @swagger
 * /ratings:
 *   post:
 *     tags: [Ratings]
 *     summary: Calificar a la contraparte de una reserva completada
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [bookingId, puntuacion]
 *             properties:
 *               bookingId:  { type: string, format: uuid }
 *               puntuacion: { type: integer, minimum: 1, maximum: 5 }
 *               comentario: { type: string }
 *     responses:
 *       201:
 *         description: Calificación registrada
 *       400:
 *         description: La reserva no está completada
 *       403:
 *         description: No participaste en esta reserva
 *       409:
 *         description: Ya calificaste esta reserva
 */
router.post('/', authenticate, validate(createRatingSchema), ctrl.create);

/**
 * @swagger
 * /ratings/booking/{bookingId}:
 *   get:
 *     tags: [Ratings]
 *     summary: Calificaciones de una reserva (hasta 2, una por cada parte)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bookingId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Lista de calificaciones de la reserva
 */
router.get('/booking/:bookingId', authenticate, ctrl.getByBooking);

/**
 * @swagger
 * /ratings/user/{userId}:
 *   get:
 *     tags: [Ratings]
 *     summary: Calificaciones recibidas por un usuario, con promedio (perfil público)
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Calificaciones y resumen (promedio, total)
 */
router.get('/user/:userId', ctrl.getReceivedByUser);

/**
 * @swagger
 * /ratings/me:
 *   get:
 *     tags: [Ratings]
 *     summary: Calificaciones dadas por el usuario autenticado
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de calificaciones dadas
 */
router.get('/me', authenticate, ctrl.myRatingsGiven);

module.exports = router;
