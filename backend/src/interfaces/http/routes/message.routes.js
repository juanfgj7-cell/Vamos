const router = require('express').Router();
const ctrl   = require('../controllers/message.controller');
const { authenticate } = require('../middlewares/auth.middleware');

/**
 * @swagger
 * tags:
 *   name: Messages
 *   description: Historial de chat conductor↔pasajero de una reserva (el envío de mensajes es vía Socket.io)
 */

/**
 * @swagger
 * /messages/booking/{bookingId}:
 *   get:
 *     tags: [Messages]
 *     summary: Historial de mensajes de una reserva
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bookingId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Lista de mensajes ordenados cronológicamente
 *       403:
 *         description: No participas en esta reserva
 */
router.get('/booking/:bookingId', authenticate, ctrl.getByBooking);

module.exports = router;
