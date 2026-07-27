jest.mock('../../src/infrastructure/database/trip.repository');
jest.mock('../../src/infrastructure/database/booking.repository');
jest.mock('../../src/infrastructure/realtime/socket.service');

const tripRepo = require('../../src/infrastructure/database/trip.repository');
const bookingRepo = require('../../src/infrastructure/database/booking.repository');
const socket = require('../../src/infrastructure/realtime/socket.service');
const acceptBooking = require('../../src/application/use-cases/bookings/accept-booking');

const baseBooking = {
  id: 'booking-1',
  tripId: 'trip-1',
  passengerId: 'p1',
  estado: 'PENDING',
  asientos: 2,
  paradaOrigen: null,
  paradaDestino: null,
};

const baseTrip = {
  id: 'trip-1',
  driverId: 'driver-1',
  estado: 'PUBLICADO',
  asientosTotal: 4,
  asientosDisponibles: 4,
  paradas: [{ orden: 0 }, { orden: 1 }],
};

describe('accept-booking use case', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    bookingRepo.findActiveByTrip.mockResolvedValue([]);
    bookingRepo.update.mockImplementation(async (id, data) => ({ ...baseBooking, ...data }));
    tripRepo.update.mockResolvedValue(undefined);
    tripRepo.addHistory.mockResolvedValue(undefined);
  });

  it('rechaza si la reserva no existe', async () => {
    bookingRepo.findById.mockResolvedValue(null);
    await expect(acceptBooking.execute({ bookingId: 'x', driverId: 'driver-1' }))
      .rejects.toMatchObject({ statusCode: 404 });
  });

  it('rechaza si la reserva no está PENDING', async () => {
    bookingRepo.findById.mockResolvedValue({ ...baseBooking, estado: 'ACCEPTED' });
    await expect(acceptBooking.execute({ bookingId: 'booking-1', driverId: 'driver-1' }))
      .rejects.toMatchObject({ statusCode: 400 });
  });

  it('rechaza si quien acepta no es el conductor del viaje', async () => {
    bookingRepo.findById.mockResolvedValue(baseBooking);
    tripRepo.findById.mockResolvedValue(baseTrip);
    await expect(acceptBooking.execute({ bookingId: 'booking-1', driverId: 'otro-usuario' }))
      .rejects.toMatchObject({ statusCode: 403 });
  });

  it('marca el viaje como COMPLETO cuando ya no quedan asientos disponibles', async () => {
    bookingRepo.findById.mockResolvedValue(baseBooking);
    tripRepo.findById.mockResolvedValue({ ...baseTrip, asientosDisponibles: 2 });

    await acceptBooking.execute({ bookingId: 'booking-1', driverId: 'driver-1' });

    expect(tripRepo.update).toHaveBeenCalledWith('trip-1', { asientosDisponibles: 0, estado: 'COMPLETO' });
    expect(socket.emitToUser).toHaveBeenCalledWith('p1', 'booking:accepted', { bookingId: 'booking-1', tripId: 'trip-1' });
  });

  it('acepta la reserva y mantiene el viaje PUBLICADO si quedan asientos', async () => {
    bookingRepo.findById.mockResolvedValue(baseBooking);
    tripRepo.findById.mockResolvedValue(baseTrip);

    const updated = await acceptBooking.execute({ bookingId: 'booking-1', driverId: 'driver-1' });

    expect(updated.estado).toBe('ACCEPTED');
    expect(tripRepo.update).toHaveBeenCalledWith('trip-1', { asientosDisponibles: 2, estado: 'PUBLICADO' });
  });
});
