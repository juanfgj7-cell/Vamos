'use strict';

const tripRepo         = require('../../../infrastructure/database/trip.repository');
const userRepo         = require('../../../infrastructure/database/user.repository');
const auditRepo        = require('../../../infrastructure/database/audit.repository');
const geocodingService = require('../../../infrastructure/services/geocoding.service');
const routeService     = require('../../../infrastructure/services/route.service');
const AppError         = require('../../../shared/errors/app-error');

// Geocodifica una parada si no tiene coordenadas; falla silenciosamente (degradación elegante)
const _enriquecerParada = async (parada, pais) => {
  if (parada.lat != null && parada.lng != null) return parada;
  try {
    const geo = await geocodingService.geocodirDireccion(
      `${parada.direccion}, ${parada.ciudad}`,
      { pais },
    );
    return { ...parada, lat: geo.lat, lng: geo.lng };
  } catch (err) {
    console.warn(`[publish-trip] geocoding fallido para "${parada.direccion}": ${err.message}`);
    return parada;
  }
};

/**
 * Publica un viaje con sus paradas, configuración, datos de ruta y auditoría.
 *
 * paradas: array ordenado [ origen, ...intermedias, destino ]
 * Si las paradas no tienen lat/lng, se intenta geocodificar automáticamente.
 * Si el servicio de mapas no está disponible, el viaje se publica sin datos geográficos.
 */
const execute = async ({
  driverId, vehicleId,
  ciudadOrigen, ciudadDestino, puntoSalida, puntoLlegada,
  fechaSalida, horaEstimadaLlegada,
  asientosTotal, precioPorAsiento, moneda,
  tipoViaje,
  config,
  paradas = [],
}, meta = {}) => {

  const driver = await userRepo.findById(driverId);
  if (!driver)              throw new AppError('Conductor no encontrado', 404);
  if (!driver.vehicleRegistered) throw new AppError('Debes registrar un vehículo antes de publicar viajes', 403);
  if (!driver.driverVerified) {
    throw new AppError(
      'Debes completar la verificación de documentos (cédula, licencia de conducir) antes de publicar viajes. ' +
      'Sube tus documentos desde Perfil > Verificar documentos y espera la aprobación de un administrador.',
      403,
    );
  }

  if (paradas.length < 2) throw new AppError('El viaje debe tener al menos un origen y un destino', 400);

  // ── 1. Enriquecer paradas con coordenadas (en paralelo) ──────────────
  const pais       = process.env.MAPS_COUNTRY || 'EC';
  const paradasGeo = await Promise.all(paradas.map((p) => _enriquecerParada(p, pais)));

  // ── 2. Calcular ruta si tenemos coordenadas de origen y destino ───────
  const origen     = paradasGeo[0];
  const destino    = paradasGeo[paradasGeo.length - 1];
  const intermedias = paradasGeo.slice(1, -1);
  let mapsData     = {};

  if (origen.lat != null && destino.lat != null) {
    const origenPunto  = { lat: origen.lat,  lng: origen.lng  };
    const destinoPunto = { lat: destino.lat, lng: destino.lng };
    const paradasPuntos = intermedias
      .filter((p) => p.lat != null)
      .map((p) => ({ lat: p.lat, lng: p.lng }));

    try {
      const ruta = await routeService.calcularRuta(origenPunto, destinoPunto, paradasPuntos);
      mapsData = {
        latOrigen:         origen.lat,
        lngOrigen:         origen.lng,
        latDestino:        destino.lat,
        lngDestino:        destino.lng,
        distanciaKm:       ruta.distanciaKm,
        tiempoEstimadoMin: ruta.tiempoEstimadoMin,
        polyline:          ruta.polyline,
      };
    } catch (err) {
      console.warn(`[publish-trip] cálculo de ruta fallido: ${err.message}`);
      // Guardamos al menos las coordenadas aunque la ruta no se calcule
      mapsData = {
        latOrigen:  origen.lat,
        lngOrigen:  origen.lng,
        latDestino: destino.lat,
        lngDestino: destino.lng,
      };
    }
  }

  // ── 3. Crear el viaje con todos los datos disponibles ─────────────────
  const trip = await tripRepo.create({
    driverId,
    vehicleId,
    ciudadOrigen,
    ciudadDestino,
    puntoSalida,
    puntoLlegada,
    fechaSalida:          new Date(fechaSalida),
    horaEstimadaLlegada:  horaEstimadaLlegada ? new Date(horaEstimadaLlegada) : null,
    asientosTotal,
    asientosDisponibles:  asientosTotal,
    precioPorAsiento,
    moneda:               moneda || 'USD',
    tipoViaje:            tipoViaje || 'IDA',
    estado:               'PUBLICADO',
    ...mapsData,
  });

  // ── 4. Crear paradas con coordenadas enriquecidas ─────────────────────
  await tripRepo.createStops(
    paradasGeo.map((p, i) => ({
      tripId:            trip.id,
      orden:             i,
      ciudad:            p.ciudad,
      direccion:         p.direccion,
      lat:               p.lat    ?? null,
      lng:               p.lng    ?? null,
      horaEstimada:      p.horaEstimada ? new Date(p.horaEstimada) : null,
      precioDesdeOrigen: p.precioDesdeOrigen ?? null,
    })),
  );

  // ── 5. Configuración opcional ─────────────────────────────────────────
  if (config) {
    await tripRepo.createConfig({
      tripId:               trip.id,
      equipajePermitido:    config.equipajePermitido    ?? true,
      permiteMascotas:      config.permiteMascotas       ?? false,
      permiteFumar:         config.permiteFumar           ?? false,
      aireAcondicionado:    config.aireAcondicionado     ?? false,
      musica:               config.musica                 ?? true,
      espacioMaletas:       config.espacioMaletas         ?? true,
      paradasPermitidas:    config.paradasPermitidas     ?? false,
      desvioMaximoKm:       config.desvioMaximoKm        ?? 0,
      comentariosConductor: config.comentariosConductor  ?? null,
    });
  }

  // ── 6. Historial y auditoría ──────────────────────────────────────────
  await tripRepo.addHistory(trip.id, 'PUBLICADO', 'Viaje publicado', driverId);
  auditRepo.log(driverId, 'TRIP_PUBLISH', meta);

  return tripRepo.findById(trip.id);
};

module.exports = { execute };
