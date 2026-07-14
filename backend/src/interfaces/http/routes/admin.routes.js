const router = require('express').Router();
const ctrl   = require('../controllers/admin.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize }    = require('../middlewares/role.middleware');
const {
  listUsersSchema, updateUserStatusSchema, listUploadsSchema, reviewUploadSchema,
  listTripsSchema, listBookingsSchema, cancelTripSchema,
  validateQuery, validateBody,
} = require('../../../shared/validators/admin.validator');

// Todas las rutas de este archivo requieren estar autenticado y tener rol ADMIN
router.use(authenticate, authorize('ADMIN'));

/**
 * @swagger
 * tags:
 *   name: Admin
 *   description: Panel de administración (requiere rol ADMIN)
 */

/**
 * @swagger
 * /admin/stats:
 *   get:
 *     tags: [Admin]
 *     summary: Métricas generales de la plataforma
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Totales de usuarios, viajes, reservas e ingresos
 */
router.get('/stats', ctrl.getStats);

/**
 * @swagger
 * /admin/users:
 *   get:
 *     tags: [Admin]
 *     summary: Listar/buscar usuarios
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: status
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Lista paginada de usuarios
 */
router.get('/users', validateQuery(listUsersSchema), ctrl.listUsers);

/**
 * @swagger
 * /admin/users/{id}/status:
 *   patch:
 *     tags: [Admin]
 *     summary: Suspender, banear o reactivar un usuario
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
 *             required: [status]
 *             properties:
 *               status: { type: string, enum: [ACTIVE, SUSPENDED, BANNED] }
 *     responses:
 *       200:
 *         description: Estado actualizado
 *       403:
 *         description: No se puede cambiar el estado de otro administrador
 */
router.patch('/users/:id/status', validateBody(updateUserStatusSchema), ctrl.updateUserStatus);

/**
 * @swagger
 * /admin/uploads:
 *   get:
 *     tags: [Admin]
 *     summary: Cola de documentos por revisar (cédula, licencia, matrícula, seguro)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [PENDING, APPROVED, REJECTED] }
 *     responses:
 *       200:
 *         description: Lista paginada de documentos
 */
router.get('/uploads', validateQuery(listUploadsSchema), ctrl.listUploads);

/**
 * @swagger
 * /admin/uploads/{id}:
 *   patch:
 *     tags: [Admin]
 *     summary: Aprobar o rechazar un documento subido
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
 *             required: [status]
 *             properties:
 *               status: { type: string, enum: [APPROVED, REJECTED] }
 *     responses:
 *       200:
 *         description: Documento revisado. Aprobar DRIVER_LICENSE activa driverVerified.
 *       400:
 *         description: El documento ya fue revisado
 */
router.patch('/uploads/:id', validateBody(reviewUploadSchema), ctrl.reviewUpload);

/**
 * @swagger
 * /admin/trips:
 *   get:
 *     tags: [Admin]
 *     summary: Supervisión de todos los viajes de la plataforma
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: estado
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Lista paginada de viajes
 */
router.get('/trips', validateQuery(listTripsSchema), ctrl.listTrips);

/**
 * @swagger
 * /admin/trips/{id}/cancel:
 *   post:
 *     tags: [Admin]
 *     summary: Forzar la cancelación de un viaje (disputas, abuso)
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
router.post('/trips/:id/cancel', validateBody(cancelTripSchema), ctrl.cancelTrip);

/**
 * @swagger
 * /admin/bookings:
 *   get:
 *     tags: [Admin]
 *     summary: Supervisión de todas las reservas de la plataforma
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: estado
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Lista paginada de reservas
 */
router.get('/bookings', validateQuery(listBookingsSchema), ctrl.listBookings);

module.exports = router;
