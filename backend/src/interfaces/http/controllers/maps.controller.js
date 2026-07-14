'use strict';

const geocodingService = require('../../../infrastructure/services/geocoding.service');
const routeService     = require('../../../infrastructure/services/route.service');
const { PAIS_ACTIVO }  = require('../../../infrastructure/maps/country-validator');

const wrap = (fn) => async (req, res, next) => {
  try { await fn(req, res, next); } catch (err) { next(err); }
};

/**
 * GET /api/v1/maps/autocomplete?q=Terminal+Quito&pais=EC
 * Sugerencias de dirección para el campo de búsqueda.
 */
const autocomplete = wrap(async (req, res) => {
  const { q, pais, sessionToken } = req.query;
  const sugerencias = await geocodingService.autocompletar(q, {
    pais: pais || PAIS_ACTIVO,
    sessionToken,
  });
  res.json({ success: true, data: sugerencias });
});

/**
 * GET /api/v1/maps/geocode?address=Terminal+Quitumbe+Quito&pais=EC
 * Convierte una dirección en coordenadas geográficas.
 */
const geocode = wrap(async (req, res) => {
  const { address, pais } = req.query;
  if (!address) return res.status(400).json({ success: false, message: 'Parámetro "address" requerido' });

  const resultado = await geocodingService.geocodirDireccion(address, { pais: pais || PAIS_ACTIVO });
  res.json({ success: true, data: resultado });
});

/**
 * GET /api/v1/maps/reverse?lat=-0.2295&lng=-78.5243
 * Convierte coordenadas en una dirección legible.
 */
const reverseGeocode = wrap(async (req, res) => {
  const lat = parseFloat(req.query.lat);
  const lng = parseFloat(req.query.lng);

  if (isNaN(lat) || isNaN(lng)) {
    return res.status(400).json({ success: false, message: 'Parámetros "lat" y "lng" numéricos requeridos' });
  }

  const resultado = await geocodingService.geocodirInverso(lat, lng);
  res.json({ success: true, data: resultado });
});

/**
 * POST /api/v1/maps/route
 * Calcula ruta, distancia, duración y polilínea entre origen y destino.
 */
const route = wrap(async (req, res) => {
  const { origen, destino, paradas = [] } = req.body;

  if (!origen || !destino) {
    return res.status(400).json({ success: false, message: 'Se requieren "origen" y "destino"' });
  }

  const resultado = await routeService.calcularRuta(origen, destino, paradas);
  res.json({ success: true, data: resultado });
});

module.exports = { autocomplete, geocode, reverseGeocode, route };
