// Modelo económico de VAMOS.
// El precio lo fija el conductor; la plataforma cobra una comisión porcentual.

const COMMISSION_RATE = parseFloat(process.env.PLATFORM_COMMISSION || '0.10'); // 10 %

/**
 * Calcula la distribución económica de una reserva.
 * @param {number} precioPorAsiento  Precio unitario por asiento
 * @param {number} asientos          Número de asientos reservados
 * @returns {{ precioPorAsiento, asientos, totalPagado, comisionPlataforma, montoNeto }}
 */
const calcular = (precioPorAsiento, asientos = 1) => {
  const totalPagado        = round(precioPorAsiento * asientos);
  const comisionPlataforma = round(totalPagado * COMMISSION_RATE);
  const montoNeto          = round(totalPagado - comisionPlataforma);

  return { precioPorAsiento, asientos, totalPagado, comisionPlataforma, montoNeto };
};

/**
 * Calcula el precio por asiento para un tramo parcial del viaje.
 * Si las paradas tienen precioDesdeOrigen configurado, lo usa directamente.
 * De lo contrario, pro-rata proporcionalmente por número de segmentos.
 *
 * @param {number} precioPorAsientoCompleto  Precio del viaje completo
 * @param {object|null} paradaOrigen         TripStop de inicio (null = origen del viaje)
 * @param {object|null} paradaDestino        TripStop de fin (null = destino del viaje)
 * @param {number} totalParadas              Total de paradas incluyendo origen y destino
 */
const calcularPrecioTramo = (precioPorAsientoCompleto, paradaOrigen, paradaDestino, totalParadas) => {
  // Tramo completo
  if (!paradaOrigen && !paradaDestino) return precioPorAsientoCompleto;

  const origenOrden  = paradaOrigen?.orden  ?? 0;
  const destinoOrden = paradaDestino?.orden ?? (totalParadas - 1);

  // Si ambas paradas tienen precio configurado explícitamente
  if (paradaOrigen?.precioDesdeOrigen != null && paradaDestino?.precioDesdeOrigen != null) {
    return round(paradaDestino.precioDesdeOrigen - paradaOrigen.precioDesdeOrigen);
  }

  // Pro-rata proporcional
  const totalSegmentos  = Math.max(totalParadas - 1, 1);
  const segmentosTramo  = destinoOrden - origenOrden;
  return round(precioPorAsientoCompleto * segmentosTramo / totalSegmentos);
};

const round = (n) => Math.round(n * 100) / 100;

module.exports = { calcular, calcularPrecioTramo, COMMISSION_RATE };
