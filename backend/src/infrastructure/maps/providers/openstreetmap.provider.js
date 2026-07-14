'use strict';

const axios        = require('axios');
const IMapProvider = require('../IMapProvider');
const AppError     = require('../../../shared/errors/app-error');

// Nominatim ToS exige User-Agent identificable y no-comercial sin clave
const NOMINATIM  = 'https://nominatim.openstreetmap.org';
// OSRM demo server — solo para desarrollo; en producción usar instancia propia o API paga
const OSRM_BASE  = 'https://router.project-osrm.org/route/v1/driving';
const USER_AGENT = 'VAMOS-Carpooling/1.0 (contacto@vamos.ec)';

/**
 * Proveedor de mapas: OpenStreetMap (Nominatim + OSRM).
 * Gratuito, sin API key. Ideal para desarrollo y pruebas.
 * Limitaciones en producción: Nominatim ~1 req/seg, OSRM demo es compartido.
 * Para producción, recomendamos la instancia propia de OSRM o cambiar a Google Maps.
 */
class OpenStreetMapProvider extends IMapProvider {
  get nombre() { return 'OpenStreetMap (Nominatim + OSRM)'; }

  async geocode(direccion, { pais = 'ec' } = {}) {
    const { data } = await axios.get(`${NOMINATIM}/search`, {
      params:  { q: direccion, format: 'json', limit: 1, countrycodes: pais, addressdetails: 1 },
      headers: { 'User-Agent': USER_AGENT },
      timeout: 10000,
    });

    if (!data.length) {
      throw new AppError(`No se encontró la dirección: "${direccion}"`, 404);
    }

    return {
      lat:                 parseFloat(data[0].lat),
      lng:                 parseFloat(data[0].lon),
      direccionFormateada: data[0].display_name,
    };
  }

  async reverseGeocode(lat, lng) {
    const { data } = await axios.get(`${NOMINATIM}/reverse`, {
      params:  { lat, lon: lng, format: 'json' },
      headers: { 'User-Agent': USER_AGENT },
      timeout: 10000,
    });

    if (data.error) throw new AppError('No se encontró dirección para las coordenadas dadas', 404);

    return {
      direccion: data.display_name,
      ciudad:    data.address?.city || data.address?.town || data.address?.village || '',
      pais:      data.address?.country || '',
    };
  }

  async autocomplete(consulta, { pais = 'ec' } = {}) {
    const { data } = await axios.get(`${NOMINATIM}/search`, {
      params: {
        q:            consulta,
        format:       'json',
        limit:        7,
        countrycodes: pais,
        addressdetails: 1,
      },
      headers: { 'User-Agent': USER_AGENT },
      timeout: 10000,
    });

    return data.map((r) => ({
      descripcion: r.display_name,
      placeId:     String(r.osm_id),
    }));
  }

  async calcularRuta(origen, destino, paradasIntermedias = []) {
    // OSRM usa formato: lng,lat (orden inverso a Google Maps)
    const coordStr = (p) => typeof p === 'string' ? p : `${p.lng},${p.lat}`;
    const puntos   = [origen, ...paradasIntermedias, destino].map(coordStr).join(';');

    const { data } = await axios.get(`${OSRM_BASE}/${puntos}`, {
      params:  { overview: 'full', geometries: 'polyline' },
      timeout: 15000,
    });

    if (data.code !== 'Ok' || !data.routes?.length) {
      throw new AppError('No se encontró ruta entre los puntos indicados', 404);
    }

    const route = data.routes[0];
    return {
      distanciaKm:       Math.round(route.distance / 100) / 10,
      tiempoEstimadoMin: Math.round(route.duration / 60),
      polyline:          route.geometry,
    };
  }
}

module.exports = OpenStreetMapProvider;
