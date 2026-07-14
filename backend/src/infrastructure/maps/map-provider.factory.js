'use strict';

let _instancia = null;

/**
 * Retorna el proveedor de mapas configurado (singleton).
 * Cambia MAP_PROVIDER en .env para cambiar de proveedor sin tocar ninguna lógica de negocio.
 *
 * Proveedores disponibles:
 *   openstreetmap (osm) — sin API key, ideal para desarrollo
 *   google              — requiere GOOGLE_MAPS_API_KEY
 */
const get = () => {
  if (_instancia) return _instancia;

  const nombre = (process.env.MAP_PROVIDER || 'openstreetmap').toLowerCase();

  switch (nombre) {
    case 'google': {
      const GoogleProvider = require('./providers/google.provider');
      _instancia = new GoogleProvider(process.env.GOOGLE_MAPS_API_KEY);
      break;
    }
    case 'openstreetmap':
    case 'osm':
    default: {
      const OSMProvider = require('./providers/openstreetmap.provider');
      _instancia = new OSMProvider();
    }
  }

  console.log(`[Maps] Proveedor activo: ${_instancia.nombre}`);
  return _instancia;
};

// Permite inyectar un proveedor alternativo en tests sin alterar el env
const set = (proveedor) => { _instancia = proveedor; };

const reset = () => { _instancia = null; };

module.exports = { get, set, reset };
