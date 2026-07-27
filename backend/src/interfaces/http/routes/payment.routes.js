const router = require('express').Router();
const ctrl   = require('../controllers/payment.controller');
const { authenticate } = require('../middlewares/auth.middleware');

/**
 * @swagger
 * tags:
 *   name: Payments
 *   description: Pagos de reservas (generados al finalizar el viaje)
 */

/**
 * @swagger
 * /payments/booking/{bookingId}:
 *   get:
 *     tags: [Payments]
 *     summary: Obtener el pago asociado a una reserva
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bookingId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Pago encontrado
 *       403:
 *         description: No tienes acceso a este pago
 *       404:
 *         description: Pago no encontrado
 */
router.get('/booking/:bookingId', authenticate, ctrl.getByBooking);

/**
 * @swagger
 * /payments/me:
 *   get:
 *     tags: [Payments]
 *     summary: Pagos realizados por el usuario autenticado como pasajero
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de pagos realizados
 */
router.get('/me', authenticate, ctrl.myPayments);

/**
 * @swagger
 * /payments/received:
 *   get:
 *     tags: [Payments]
 *     summary: Pagos recibidos por el usuario autenticado como conductor
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de pagos recibidos
 */
router.get('/received', authenticate, ctrl.receivedPayments);

/**
 * @swagger
 * /payments/{id}/confirm:
 *   post:
 *     tags: [Payments]
 *     summary: Confirmar pago recibido (solo conductor del viaje)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Pago confirmado (PAGADO)
 *       400:
 *         description: El pago no está en estado PENDIENTE
 *       403:
 *         description: Solo el conductor puede confirmar el pago
 */
router.post('/:id/confirm', authenticate, ctrl.confirm);

/**
 * @swagger
 * /payments/{id}/reject:
 *   post:
 *     tags: [Payments]
 *     summary: Marcar pago como fallido (solo conductor del viaje)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Pago marcado como fallido (FALLIDO)
 *       400:
 *         description: El pago no está en estado PENDIENTE
 *       403:
 *         description: Solo el conductor puede marcar el pago como fallido
 */
router.post('/:id/reject', authenticate, ctrl.reject);

/**
 * @swagger
 * /payments/{id}/charge:
 *   post:
 *     tags: [Payments]
 *     summary: Cobrar con tarjeta/transferencia vía la pasarela configurada (solo pasajero)
 *     description: >
 *       Con PAYMENT_GATEWAY=manual (valor por defecto) esto responde 501 — no hay pasarela
 *       real conectada todavía. Ver infrastructure/payments para agregar un proveedor real.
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
 *             required: [metodo]
 *             properties:
 *               metodo:
 *                 type: string
 *                 enum: [TARJETA, TRANSFERENCIA]
 *     responses:
 *       200:
 *         description: Pago cobrado
 *       400:
 *         description: Método inválido o el pago no está en estado PENDIENTE
 *       403:
 *         description: Solo el pasajero de la reserva puede pagar este pago
 *       501:
 *         description: No hay pasarela de pago real configurada
 */
router.post('/:id/charge', authenticate, ctrl.charge);

module.exports = router;
