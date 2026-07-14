'use strict';

const providerFactory                           = require('../maps/map-provider.factory');
const { geocodeCache, AUTOCOMPLETE_TTL_MS }     = require('../maps/geo.cache');
const { validarCoordenadas, getPais, PAIS_ACTIVO } = require('../maps/country-validator');
const AppError                                  = require('../../shared/errors/app-error');

/**
 * Geocodifica una dirección y valida que las coordenadas resultantes
 * pertenezcan al país configurado.
 *
 * @param {string} direccion
 * @param {{ pais?: string }} opciones
 * @returns {Promise<{ lat: number, lng: number, direccionFormateada: string }>}
 */
const geocodirDireccion = async (direccion, opciones = {}) => {
  const pais   = (opciones.pais || PAIS_ACTIVO).toUpperCase();
  const config = getPais(pais);
  const clave  = geocodeCache.key('geo', pais, direccion.toLowerCase().trim());

  const cached = geocodeCache.get(clave);
  if (cached) return cached;

  const resultado = await providerFactory.get().geocode(direccion, {
    region:     config.googleRegion,
    components: config.googleComponents,
    pais:       config.osmCountryCode,
  });

  if (!validarCoordenadas(resultado.lat, resultado.lng, pais)) {
    throw new AppError(
      `La dirección "${direccion}" no corresponde a ${config.nombre}. ` +
      'Solo se aceptan destinos dentro del territorio nacional.',
      422,
    );
  }

  geocodeCache.set(clave, resultado);
  return resultado;
};

/**
 * Convierte coordenadas a dirección legible.
 * @returns {Promise<{ direccion: string, ciudad: string, pais: string }>}
 */
const geocodirInverso = async (lat, lng) => {
  const clave  = geocodeCache.key('rev', `${lat.toFixed(5)},${lng.toFixed(5)}`);
  const cached = geocodeCache.get(clave);
  if (cached) return cached;

  const resultado = await providerFactory.get().reverseGeocode(lat, lng);
  geocodeCache.set(clave, resultado);
  return resultado;
};

/**
 * Sugerencias de autocompletado para el campo de dirección.
 * TTL corto (5 min) porque las sugerencias son efímeras.
 *
 * @param {string} consulta   — mínimo 3 caracteres
 * @param {{ pais?: string, sessionToken?: string }} opciones
 * @returns {Promise<Array<{ descripcion: string, placeId?: string }>>}
 */
const autocompletar = async (consulta, opciones = {}) => {
  if (!consulta || consulta.trim().length < 3) return [];

  const pais   = (opciones.pais || PAIS_ACTIVO).toUpperCase();
  const config = getPais(pais);
  const clave  = geocodeCache.key('auto', pais, consulta.toLowerCase().trim());

  const cached = geocodeCache.get(clave);
  if (cached) return cached;

  const resultado = await providerFactory.get().autocomplete(consulta, {
    pais:         config.osmCountryCode,
    sessionToken: opciones.sessionToken,
  });

  geocodeCache.set(clave, resultado, AUTOCOMPLETE_TTL_MS);
  return resultado;
};

module.exports = { geocodirDireccion, geocodirInverso, autocompletar };
