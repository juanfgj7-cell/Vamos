const router   = require('express').Router();
const ctrl     = require('../controllers/upload.controller');
const { avatarUploader, documentUploader } = require('../../../infrastructure/storage/upload.middleware');
const { authenticate } = require('../middlewares/auth.middleware');
const limiter  = require('../../../infrastructure/security/rate-limiter');

/**
 * @swagger
 * tags:
 *   name: Uploads
 *   description: Gestión de archivos y documentos
 */

/**
 * @swagger
 * /uploads/avatar:
 *   post:
 *     tags: [Uploads]
 *     summary: Subir o actualizar foto de perfil
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               avatar:
 *                 type: string
 *                 format: binary
 *                 description: Imagen de perfil (jpeg, png, webp — máx 5MB)
 *     responses:
 *       201:
 *         description: Avatar actualizado
 *       400:
 *         description: Archivo inválido
 *       401:
 *         description: No autorizado
 */
router.post('/avatar', authenticate, limiter.upload, avatarUploader.single('avatar'), ctrl.uploadAvatar);

/**
 * @swagger
 * /uploads/document/{type}:
 *   post:
 *     tags: [Uploads]
 *     summary: Subir documento de conductor (queda en estado PENDING)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: type
 *         required: true
 *         schema:
 *           type: string
 *           enum: [ID_DOCUMENT, DRIVER_LICENSE, VEHICLE_REGISTRATION, VEHICLE_INSURANCE]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               document:
 *                 type: string
 *                 format: binary
 *                 description: Imagen o PDF del documento (máx 10MB)
 *     responses:
 *       201:
 *         description: Documento recibido, en revisión
 *       400:
 *         description: Tipo de documento inválido o archivo no permitido
 *       401:
 *         description: No autorizado
 */
router.post('/document/:type', authenticate, limiter.upload, documentUploader.single('document'), ctrl.uploadDocument);

/**
 * @swagger
 * /uploads/me:
 *   get:
 *     tags: [Uploads]
 *     summary: Ver el estado de mis documentos (avatar y verificación de conductor)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Un registro por tipo de documento (el más reciente), con su status PENDING/APPROVED/REJECTED
 *       401:
 *         description: No autorizado
 */
router.get('/me', authenticate, ctrl.myUploads);

module.exports = router;
