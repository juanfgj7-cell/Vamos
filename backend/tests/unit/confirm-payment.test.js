jest.mock('../../src/infrastructure/database/payment.repository');
jest.mock('../../src/infrastructure/realtime/socket.service');

const paymentRepo = require('../../src/infrastructure/database/payment.repository');
const socket = require('../../src/infrastructure/realtime/socket.service');
const confirmPayment = require('../../src/application/use-cases/payments/confirm-payment');

const basePayment = {
  id: 'pay-1',
  bookingId: 'booking-1',
  estado: 'PENDIENTE',
  booking: {
    passenger: { id: 'p1' },
    trip: { driver: { id: 'driver-1' } },
  },
};

describe('confirm-payment use case', () => {
  beforeEach(() => jest.clearAllMocks());

  it('rechaza si el pago no existe', async () => {
    paymentRepo.findById.mockResolvedValue(null);
    await expect(confirmPayment.execute({ paymentId: 'x', driverId: 'driver-1' }))
      .rejects.toMatchObject({ statusCode: 404 });
  });

  it('rechaza si quien confirma no es el conductor del viaje', async () => {
    paymentRepo.findById.mockResolvedValue(basePayment);
    await expect(confirmPayment.execute({ paymentId: 'pay-1', driverId: 'otro' }))
      .rejects.toMatchObject({ statusCode: 403 });
  });

  it('rechaza si el pago ya no está PENDIENTE', async () => {
    paymentRepo.findById.mockResolvedValue({ ...basePayment, estado: 'PAGADO' });
    await expect(confirmPayment.execute({ paymentId: 'pay-1', driverId: 'driver-1' }))
      .rejects.toMatchObject({ statusCode: 400 });
  });

  it('marca el pago como PAGADO y notifica al pasajero', async () => {
    paymentRepo.findById.mockResolvedValue(basePayment);
    paymentRepo.update.mockResolvedValue({ ...basePayment, estado: 'PAGADO' });

    const result = await confirmPayment.execute({ paymentId: 'pay-1', driverId: 'driver-1' });

    expect(paymentRepo.update).toHaveBeenCalledWith('pay-1', { estado: 'PAGADO' });
    expect(socket.emitToUser).toHaveBeenCalledWith('p1', 'payment:confirmed', { paymentId: 'pay-1', bookingId: 'booking-1' });
    expect(result.estado).toBe('PAGADO');
  });
});
