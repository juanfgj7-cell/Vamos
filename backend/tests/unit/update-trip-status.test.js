jest.mock('../../src/infrastructure/database/trip.repository');
jest.mock('../../src/infrastructure/realtime/socket.service');
jest.mock('../../src/infrastructure/database/prisma.client', () => ({
  booking: { findMany: jest.fn(), updateMany: jest.fn() },
  payment: { create: jest.fn() },
}));

const tripRepo = require('../../src/infrastructure/database/trip.repository');
const socket = require('../../src/infrastructure/realtime/socket.service');
const prisma = require('../../src/infrastructure/database/prisma.client');
const updateTripStatus = require('../../src/application/use-cases/trips/update-trip-status');

const baseTrip = {
  id: 'trip-1',
  driverId: 'driver-1',
  estado: 'PUBLICADO',
  bookings: [],
};

describe('update-trip-status use case', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    tripRepo.update.mockResolvedValue(undefined);
    tripRepo.addHistory.mockResolvedValue(undefined);
    tripRepo.findById.mockResolvedValue(baseTrip);
  });

  it('rechaza si quien cambia el estado no es el conductor', async () => {
    await expect(updateTripStatus.execute({ tripId: 'trip-1', userId: 'otro', nuevoEstado: 'EN_CURSO' }))
      .rejects.toMatchObject({ statusCode: 403 });
  });

  it('rechaza transiciones no permitidas (ej. PUBLICADO -> FINALIZADO directo)', async () => {
    await expect(updateTripStatus.execute({ tripId: 'trip-1', userId: 'driver-1', nuevoEstado: 'FINALIZADO' }))
      .rejects.toMatchObject({ statusCode: 400 });
  });

  it('EN_CURSO notifica solo a los pasajeros con reserva ACCEPTED', async () => {
    tripRepo.findById.mockResolvedValue({
      ...baseTrip,
      bookings: [
        { estado: 'ACCEPTED', passenger: { id: 'p1' } },
        { estado: 'PENDING', passenger: { id: 'p2' } },
      ],
    });

    await updateTripStatus.execute({ tripId: 'trip-1', userId: 'driver-1', nuevoEstado: 'EN_CURSO' });

    expect(socket.emitToUsers).toHaveBeenCalledWith(['p1'], 'trip:started', { tripId: 'trip-1' });
  });

  it('FINALIZADO completa las reservas ACCEPTED y crea un Payment PENDIENTE por cada una', async () => {
    tripRepo.findById.mockResolvedValue({ ...baseTrip, estado: 'EN_CURSO' });
    prisma.booking.findMany.mockResolvedValue([
      { id: 'b1', totalPagado: 40, passengerId: 'p1' },
      { id: 'b2', totalPagado: 20, passengerId: 'p2' },
    ]);
    prisma.payment.create
      .mockResolvedValueOnce({ id: 'pay1', monto: 40 })
      .mockResolvedValueOnce({ id: 'pay2', monto: 20 });

    await updateTripStatus.execute({ tripId: 'trip-1', userId: 'driver-1', nuevoEstado: 'FINALIZADO' });

    expect(prisma.booking.updateMany).toHaveBeenCalledWith({
      where: { tripId: 'trip-1', estado: 'ACCEPTED' },
      data: { estado: 'COMPLETED' },
    });
    expect(prisma.payment.create).toHaveBeenCalledTimes(2);
    expect(socket.emitToUser).toHaveBeenCalledWith('p1', 'trip:finalized', { tripId: 'trip-1', bookingId: 'b1', paymentId: 'pay1', monto: 40 });
    expect(socket.emitToUser).toHaveBeenCalledWith('p2', 'trip:finalized', { tripId: 'trip-1', bookingId: 'b2', paymentId: 'pay2', monto: 20 });
  });
});
