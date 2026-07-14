'use strict';

/**
 * Interfaz abstracta para proveedores de mapas.
 * Toda la lógica de negocio debe depender de esta interfaz, nunca de un proveedor concreto.
 * Para agregar un nuevo proveedor (Mapbox, HERE, etc.) basta con extender esta clase.
 */
class IMapProvider {
  get nombre() { return 'IMapProvider'; }

  /**
   * Convierte una dirección de texto a coordenadas geográficas.
   * @param {string} direccion
   * @param {{ region?: string, components?: string, pais?: string }} opciones
   * @returns {Promise<{ lat: number, lng: number, direccionFormateada: string }>}
   */
  async geocode(direccion, opciones = {}) {
    throw new Error(`${this.nombre}: geocode no implementado`);
  }

  /**
   * Convierte coordenadas a una dirección legible.
   * @param {number} lat
   * @param {number} lng
   * @returns {Promise<{ direccion: string, ciudad: string, pais: string }>}
   */
  async reverseGeocode(lat, lng) {
    throw new Error(`${this.nombre}: reverseGeocode no implementado`);
  }

  /**
   * Sugerencias de autocompletado para una consulta de texto.
   * @param {string} consulta
   * @param {{ pais?: string, sessionToken?: string }} opciones
   * @returns {Promise<Array<{ descripcion: string, placeId?: string }>>}
   */
  async autocomplete(consulta, opciones = {}) {
    throw new Error(`${this.nombre}: autocomplete no implementado`);
  }

  /**
   * Calcula la ruta completa entre origen y destino, incluyendo paradas intermedias.
   * @param {{ lat: number, lng: number }|string} origen
   * @param {{ lat: number, lng: number }|string} destino
   * @param {Array<{ lat: number, lng: number }|string>} paradasIntermedias
   * @returns {Promise<{ distanciaKm: number, tiempoEstimadoMin: number, polyline: string }>}
   */
  async calcularRuta(origen, destino, paradasIntermedias = []) {
    throw new Error(`${this.nombre}: calcularRuta no implementado`);
  }

  /**
   * Calcula solo distancia y tiempo entre dos puntos (sin polyline completa).
   * Implementación por defecto: delega a calcularRuta.
   * @returns {Promise<{ distanciaKm: number, tiempoEstimadoMin: number }>}
   */
  async calcularDistancia(origen, destino) {
    const { distanciaKm, tiempoEstimadoMin } = await this.calcularRuta(origen, destino);
    return { distanciaKm, tiempoEstimadoMin };
  }
}

module.exports = IMapProvider;
