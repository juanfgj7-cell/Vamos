'use strict';

const router = require('express').Router();
const ctrl   = require('../controllers/maps.controller');
const { authenticate } = require('../middlewares/auth.middleware');

/**
 * @swagger
 * tags:
 *   name: Maps
 *   description: Geocoding, autocompletado y cálculo de rutas (desacoplado del proveedor)
 */

/**
 * @swagger
 * /maps/autocomplete:
 *   get:
 *     tags: [Maps]
 *     summary: Sugerencias de autocompletado para una dirección
 *     description: >
 *       Proxy seguro hacia el proveedor de mapas configurado.
 *       La API key nunca se expone al cliente.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema: { type: string, minLength: 3 }
 *         example: "Terminal Quitumbe"
 *       - in: query
 *         name: pais
 *         schema: { type: string, default: EC }
 *       - in: query
 *         name: sessionToken
 *         schema: { type: string }
 *         description: "Token de sesión de Google Places (reduce costos)"
 *     responses:
 *       200:
 *         description: Lista de sugerencias
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data:
 *                   type: array
 *                   items: { $ref: '#/components/schemas/AutocompleteResult' }
 */
router.get('/autocomplete', authenticate, ctrl.autocomplete);

/**
 * @swagger
 * /maps/geocode:
 *   get:
 *     tags: [Maps]
 *     summary: Convierte una dirección en coordenadas (lat/lng)
 *     description: Valida automáticamente que la dirección pertenezca al país configurado.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: address
 *         required: true
 *         schema: { type: string }
 *         example: "Terminal Terrestre de Guayaquil"
 *       - in: query
 *         name: pais
 *         schema: { type: string, default: EC }
 *     responses:
 *       200:
 *         description: Coordenadas de la dirección
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data: { $ref: '#/components/schemas/GeocodeResult' }
 *       422:
 *         description: La dirección no pertenece al país configurado
 */
router.get('/geocode', authenticate, ctrl.geocode);

/**
 * @swagger
 * /maps/reverse:
 *   get:
 *     tags: [Maps]
 *     summary: Convierte coordenadas en dirección legible (reverse geocoding)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: lat
 *         required: true
 *         schema: { type: number, format: float }
 *         example: -0.2295
 *       - in: query
 *         name: lng
 *         required: true
 *         schema: { type: number, format: float }
 *         example: -78.5243
 *     responses:
 *       200:
 *         description: Dirección resultante
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data: { $ref: '#/components/schemas/ReverseGeocodeResult' }
 */
router.get('/reverse', authenticate, ctrl.reverseGeocode);

/**
 * @swagger
 * /maps/route:
 *   post:
 *     tags: [Maps]
 *     summary: Calcula ruta, distancia, duración y polilínea entre dos puntos
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [origen, destino]
 *             properties:
 *               origen:
 *                 $ref: '#/components/schemas/GeoPoint'
 *               destino:
 *                 $ref: '#/components/schemas/GeoPoint'
 *               paradas:
 *                 type: array
 *                 items: { $ref: '#/components/schemas/GeoPoint' }
 *                 description: Paradas intermedias opcionales
 *     responses:
 *       200:
 *         description: Información de ruta
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data: { $ref: '#/components/schemas/RouteResult' }
 */
router.post('/route', authenticate, ctrl.route);

module.exports = router;
