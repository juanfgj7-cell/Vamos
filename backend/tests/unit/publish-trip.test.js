jest.mock('../../src/infrastructure/database/trip.repository');
jest.mock('../../src/infrastructure/database/user.repository');
jest.mock('../../src/infrastructure/database/audit.repository');
jest.mock('../../src/infrastructure/services/geocoding.service');
jest.mock('../../src/infrastructure/services/route.service');

const tripRepo = require('../../src/infrastructure/database/trip.repository');
const userRepo = require('../../src/infrastructure/database/user.repository');
const routeService = require('../../src/infrastructure/services/route.service');
const publishTrip = require('../../src/application/use-cases/trips/publish-trip');

const baseParadas = [
  { ciudad: 'Quito', direccion: 'Terminal Norte', lat: -0.15, lng: -78.48 },
  { ciudad: 'Guayaquil', direccion: 'Terminal Terrestre', lat: -2.17, lng: -79.92 },
];

const basePayload = {
  driverId: 'driver-1',
  vehicleId: 'vehicle-1',
  ciudadOrigen: 'Quito',
  ciudadDestino: 'Guayaquil',
  puntoSalida: 'Terminal Norte',
  puntoLlegada: 'Terminal Terrestre',
  fechaSalida: '2026-08-01T08:00:00.000Z',
  asientosTotal: 4,
  precioPorAsiento: 10,
  paradas: baseParadas,
};

describe('publish-trip use case', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    routeService.calcularRuta.mockResolvedValue({ distanciaKm: 420, tiempoEstimadoMin: 300, polyline: 'xyz' });
    tripRepo.create.mockImplementation(async (data) => ({ id: 'trip-1', ...data }));
    tripRepo.createStops.mockResolvedValue(undefined);
    tripRepo.addHistory.mockResolvedValue(undefined);
    tripRepo.findById.mockResolvedValue({ id: 'trip-1' });
  });

  it('rechaza si el conductor no tiene un vehículo registrado', async () => {
    userRepo.findById.mockResolvedValue({ id: 'driver-1', vehicleRegistered: false, driverVerified: false });

    await expect(publishTrip.execute(basePayload)).rejects.toMatchObject({ statusCode: 403 });
  });

  it('rechaza si el conductor tiene vehículo pero sus documentos no están verificados', async () => {
    userRepo.findById.mockResolvedValue({ id: 'driver-1', vehicleRegistered: true, driverVerified: false });

    await expect(publishTrip.execute(basePayload)).rejects.toMatchObject({ statusCode: 403 });
    expect(tripRepo.create).not.toHaveBeenCalled();
  });

  it('publica el viaje cuando el conductor tiene vehículo y documentos verificados', async () => {
    userRepo.findById.mockResolvedValue({ id: 'driver-1', vehicleRegistered: true, driverVerified: true });

    await publishTrip.execute(basePayload);

    expect(tripRepo.create).toHaveBeenCalledWith(expect.objectContaining({
      driverId: 'driver-1',
      estado: 'PUBLICADO',
      latOrigen: -0.15,
      latDestino: -2.17,
    }));
  });
});
