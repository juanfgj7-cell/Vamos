'use strict';

const providerFactory = require('../maps/map-provider.factory');
const { routeCache }  = require('../maps/geo.cache');

const _clave = (origen, destino, paradas) => {
  const fmt = (p) => typeof p === 'string' ? p : `${p.lat.toFixed(5)},${p.lng.toFixed(5)}`;
  return routeCache.key('route', fmt(origen), paradas.map(fmt).join('|'), fmt(destino));
};

/**
 * Calcula la ruta entre origen y destino, con paradas intermedias opcionales.
 * Resultado cacheado para reducir costos de API.
 *
 * @param {{ lat: number, lng: number }|string} origen
 * @param {{ lat: number, lng: number }|string} destino
 * @param {Array<{ lat: number, lng: number }|string>} paradasIntermedias
 * @returns {Promise<{ distanciaKm: number, tiempoEstimadoMin: number, polyline: string }>}
 */
const calcularRuta = async (origen, destino, paradasIntermedias = []) => {
  const clave  = _clave(origen, destino, paradasIntermedias);
  const cached = routeCache.get(clave);
  if (cached) return cached;

  const resultado = await providerFactory.get().calcularRuta(origen, destino, paradasIntermedias);
  routeCache.set(clave, resultado);
  return resultado;
};

/**
 * Calcula solo distancia y tiempo (sin polyline), con caché compartido.
 * @returns {Promise<{ distanciaKm: number, tiempoEstimadoMin: number }>}
 */
const calcularDistancia = async (origen, destino) => {
  const { distanciaKm, tiempoEstimadoMin } = await calcularRuta(origen, destino);
  return { distanciaKm, tiempoEstimadoMin };
};

module.exports = { calcularRuta, calcularDistancia };
