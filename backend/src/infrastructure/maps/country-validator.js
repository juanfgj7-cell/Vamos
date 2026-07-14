'use strict';

/**
 * Configuración por país.
 * Para soportar un nuevo país, basta con agregar una entrada aquí.
 * La arquitectura de negocio no cambia.
 */
const PAISES = {
  EC: {
    nombre:           'Ecuador',
    // Bounding box (incluye archipiélago Galápagos)
    bounds: { minLat: -5.2, maxLat: 1.5, minLng: -92.0, maxLng: -75.0 },
    googleRegion:     'ec',
    googleComponents: 'country:EC',
    osmCountryCode:   'ec',
    currencyCode:     'USD',
    phonePrefix:      '+593',
  },
  // Ejemplos para expansión futura:
  // CO: {
  //   nombre: 'Colombia',
  //   bounds: { minLat: -4.5, maxLat: 12.5, minLng: -82.0, maxLng: -66.0 },
  //   googleRegion: 'co', googleComponents: 'country:CO',
  //   osmCountryCode: 'co', currencyCode: 'COP', phonePrefix: '+57',
  // },
  // PE: {
  //   nombre: 'Perú',
  //   bounds: { minLat: -18.4, maxLat: -0.03, minLng: -81.4, maxLng: -68.7 },
  //   googleRegion: 'pe', googleComponents: 'country:PE',
  //   osmCountryCode: 'pe', currencyCode: 'PEN', phonePrefix: '+51',
  // },
};

const PAIS_ACTIVO = process.env.MAPS_COUNTRY || 'EC';

const getPais = (codigoPais = PAIS_ACTIVO) => {
  const pais = PAISES[codigoPais.toUpperCase()];
  if (!pais) throw new Error(`País no soportado: ${codigoPais}. Países disponibles: ${Object.keys(PAISES).join(', ')}`);
  return pais;
};

/**
 * Verifica si unas coordenadas caen dentro de los límites geográficos del país.
 * @returns {boolean}
 */
const validarCoordenadas = (lat, lng, codigoPais = PAIS_ACTIVO) => {
  const { bounds } = getPais(codigoPais);
  return lat >= bounds.minLat && lat <= bounds.maxLat
      && lng >= bounds.minLng && lng <= bounds.maxLng;
};

module.exports = { PAISES, PAIS_ACTIVO, getPais, validarCoordenadas };
