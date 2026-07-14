'use strict';

const axios       = require('axios');
const IMapProvider = require('../IMapProvider');
const AppError    = require('../../../shared/errors/app-error');

const BASE = 'https://maps.googleapis.com/maps/api';

/**
 * Proveedor de mapas: Google Maps Platform.
 * Requiere GOOGLE_MAPS_API_KEY con los siguientes APIs habilitados:
 *   - Geocoding API
 *   - Places API (Autocomplete)
 *   - Directions API
 */
class GoogleMapsProvider extends IMapProvider {
  constructor(apiKey) {
    super();
    if (!apiKey) throw new Error('Falta GOOGLE_MAPS_API_KEY en las variables de entorno');
    this._key = apiKey;
  }

  get nombre() { return 'Google Maps'; }

  _puntoStr(p) {
    return typeof p === 'string' ? p : `${p.lat},${p.lng}`;
  }

  async geocode(direccion, { region = 'ec', components } = {}) {
    const params = { address: direccion, region, key: this._key };
    if (components) params.components = components;

    const { data } = await axios.get(`${BASE}/geocode/json`, { params, timeout: 8000 });

    if (data.status === 'ZERO_RESULTS') {
      throw new AppError(`No se encontró la dirección: "${direccion}"`, 404);
    }
    if (data.status !== 'OK') {
      throw new AppError(`Google Geocoding: ${data.status} — ${data.error_message || ''}`, 502);
    }

    const r = data.results[0];
    return {
      lat:                 r.geometry.location.lat,
      lng:                 r.geometry.location.lng,
      direccionFormateada: r.formatted_address,
    };
  }

  async reverseGeocode(lat, lng) {
    const { data } = await axios.get(`${BASE}/geocode/json`, {
      params:  { latlng: `${lat},${lng}`, key: this._key },
      timeout: 8000,
    });

    if (data.status !== 'OK') {
      throw new AppError(`Google Reverse Geocoding: ${data.status}`, 502);
    }

    const r    = data.results[0];
    const comp = {};
    r.address_components.forEach((c) => c.types.forEach((t) => { comp[t] = c.long_name; }));

    return {
      direccion: r.formatted_address,
      ciudad:    comp.locality || comp.administrative_area_level_2 || '',
      pais:      comp.country  || '',
    };
  }

  async autocomplete(consulta, { pais = 'ec', sessionToken } = {}) {
    const params = {
      input:      consulta,
      components: `country:${pais}`,
      language:   'es',
      key:        this._key,
    };
    if (sessionToken) params.sessiontoken = sessionToken;

    const { data } = await axios.get(`${BASE}/place/autocomplete/json`, { params, timeout: 8000 });

    if (data.status === 'ZERO_RESULTS') return [];
    if (data.status !== 'OK') {
      throw new AppError(`Google Autocomplete: ${data.status}`, 502);
    }

    return data.predictions.map((p) => ({
      descripcion: p.description,
      placeId:     p.place_id,
    }));
  }

  async calcularRuta(origen, destino, paradasIntermedias = []) {
    const params = {
      origin:      this._puntoStr(origen),
      destination: this._puntoStr(destino),
      language:    'es',
      key:         this._key,
    };
    if (paradasIntermedias.length) {
      params.waypoints = paradasIntermedias.map(this._puntoStr).join('|');
    }

    const { data } = await axios.get(`${BASE}/directions/json`, { params, timeout: 10000 });

    if (data.status === 'ZERO_RESULTS') {
      throw new AppError('No se encontró ruta entre los puntos indicados', 404);
    }
    if (data.status !== 'OK') {
      throw new AppError(`Google Directions: ${data.status}`, 502);
    }

    const route       = data.routes[0];
    const distanciaM  = route.legs.reduce((a, l) => a + l.distance.value, 0);
    const duracionSeg = route.legs.reduce((a, l) => a + l.duration.value, 0);

    return {
      distanciaKm:       Math.round(distanciaM / 100) / 10,
      tiempoEstimadoMin: Math.round(duracionSeg / 60),
      polyline:          route.overview_polyline.points,
    };
  }
}

module.exports = GoogleMapsProvider;
