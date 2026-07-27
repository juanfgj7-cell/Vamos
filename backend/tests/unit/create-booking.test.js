jest.mock('../../src/infrastructure/database/trip.repository');
jest.mock('../../src/infrastructure/database/booking.repository');
jest.mock('../../src/infrastructure/database/audit.repository');
jest.mock('../../src/infrastructure/realtime/socket.service');

const tripRepo = require('../../src/infrastructure/database/trip.repository');
const bookingRepo = require('../../src/infrastructure/database/booking.repository');
const socket = require('../../src/infrastructure/realtime/socket.service');
const createBooking = require('../../src/application/use-cases/bookings/create-booking');

const baseTrip = {
  id: 'trip-1',
  driverId: 'driver-1',
  estado: 'PUBLICADO',
  asientosTotal: 4,
  precioPorAsiento: 10,
  paradas: [{ orden: 0 }, { orden: 1 }],
};

describe('create-booking use case', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    bookingRepo.findByTripAndPassenger.mockResolvedValue(null);
    bookingRepo.findActiveByTrip.mockResolvedValue([]);
    bookingRepo.create.mockImplementation(async (data) => ({ id: 'booking-1', ...data }));
    tripRepo.addHistory.mockResolvedValue(undefined);
  });

  it('rechaza si el viaje no existe', async () => {
    tripRepo.findById.mockResolvedValue(null);
    await expect(createBooking.execute({ tripId: 'x', passengerId: 'p1', asientos: 1 }))
      .rejects.toMatchObject({ statusCode: 404 });
  });

  it('rechaza si el viaje no está PUBLICADO', async () => {
    tripRepo.findById.mockResolvedValue({ ...baseTrip, estado: 'CANCELADO' });
    await expect(createBooking.execute({ tripId: 'trip-1', passengerId: 'p1', asientos: 1 }))
      .rejects.toMatchObject({ statusCode: 400 });
  });

  it('rechaza si el conductor intenta reservar su propio viaje', async () => {
    tripRepo.findById.mockResolvedValue(baseTrip);
    await expect(createBooking.execute({ tripId: 'trip-1', passengerId: 'driver-1', asientos: 1 }))
      .rejects.toMatchObject({ statusCode: 400 });
  });

  it('rechaza si ya existe una reserva activa del mismo pasajero', async () => {
    tripRepo.findById.mockResolvedValue(baseTrip);
    bookingRepo.findByTripAndPassenger.mockResolvedValue({ id: 'existing' });
    await expect(createBooking.execute({ tripId: 'trip-1', passengerId: 'p1', asientos: 1 }))
      .rejects.toMatchObject({ statusCode: 409 });
  });

  it('rechaza si no hay asientos disponibles para el tramo', async () => {
    tripRepo.findById.mockResolvedValue(baseTrip);
    bookingRepo.findActiveByTrip.mockResolvedValue([
      { estado: 'ACCEPTED', asientos: 4, paradaOrigen: null, paradaDestino: null },
    ]);
    await expect(createBooking.execute({ tripId: 'trip-1', passengerId: 'p1', asientos: 1 }))
      .rejects.toMatchObject({ statusCode: 400 });
  });

  it('crea la reserva, calcula el precio y notifica al conductor', async () => {
    tripRepo.findById.mockResolvedValue(baseTrip);

    const booking = await createBooking.execute({ tripId: 'trip-1', passengerId: 'p1', asientos: 2 });

    expect(booking.totalPagado).toBe(20);
    expect(booking.comisionPlataforma).toBe(2);
    expect(booking.montoNeto).toBe(18);
    expect(booking.estado).toBe('PENDING');
    expect(socket.emitToUser).toHaveBeenCalledWith('driver-1', 'booking:created', expect.objectContaining({ tripId: 'trip-1' }));
  });
});
