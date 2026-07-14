'use strict';

const DEFAULT_TTL_MS = parseInt(process.env.MAPS_CACHE_TTL_HOURS || '24', 10) * 3_600_000;
const AUTOCOMPLETE_TTL_MS = 5 * 60_000; // 5 min: sugerencias son efímeras

class GeoCache {
  constructor(ttlMs = DEFAULT_TTL_MS) {
    this._store = new Map();
    this._ttl   = ttlMs;
  }

  get(clave) {
    const entrada = this._store.get(clave);
    if (!entrada) return null;
    if (Date.now() > entrada.expiresAt) {
      this._store.delete(clave);
      return null;
    }
    return entrada.valor;
  }

  set(clave, valor, ttlMs) {
    this._store.set(clave, {
      valor,
      expiresAt: Date.now() + (ttlMs ?? this._ttl),
    });
  }

  clear() { this._store.clear(); }

  get size() { return this._store.size; }

  // Helper para construir claves compuestas
  key(...partes) { return partes.join('::'); }
}

// Singleton: una caché compartida para geocoding y otra para rutas
const geocodeCache = new GeoCache();
const routeCache   = new GeoCache();

module.exports = { GeoCache, geocodeCache, routeCache, AUTOCOMPLETE_TTL_MS };
