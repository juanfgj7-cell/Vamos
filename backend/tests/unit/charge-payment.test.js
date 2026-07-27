jest.mock('../../src/infrastructure/database/payment.repository');
jest.mock('../../src/infrastructure/realtime/socket.service');
jest.mock('../../src/infrastructure/payments/payment-gateway.factory');

const paymentRepo = require('../../src/infrastructure/database/payment.repository');
const socket = require('../../src/infrastructure/realtime/socket.service');
const gatewayFactory = require('../../src/infrastructure/payments/payment-gateway.factory');
const chargePayment = require('../../src/application/use-cases/payments/charge-payment');

const basePayment = {
  id: 'pay-1',
  bookingId: 'booking-1',
  monto: 20,
  estado: 'PENDIENTE',
  booking: {
    passenger: { id: 'p1' },
    trip: { driver: { id: 'driver-1' } },
  },
};

describe('charge-payment use case (pasarela pluggable)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('rechaza un método de cobro que no sea TARJETA/TRANSFERENCIA', async () => {
    await expect(chargePayment.execute({ paymentId: 'pay-1', passengerId: 'p1', metodo: 'EFECTIVO' }))
      .rejects.toMatchObject({ statusCode: 400 });
  });

  it('rechaza si el pago no existe', async () => {
    paymentRepo.findById.mockResolvedValue(null);
    await expect(chargePayment.execute({ paymentId: 'x', passengerId: 'p1', metodo: 'TARJETA' }))
      .rejects.toMatchObject({ statusCode: 404 });
  });

  it('rechaza si quien paga no es el pasajero de la reserva', async () => {
    paymentRepo.findById.mockResolvedValue(basePayment);
    await expect(chargePayment.execute({ paymentId: 'pay-1', passengerId: 'otro', metodo: 'TARJETA' }))
      .rejects.toMatchObject({ statusCode: 403 });
  });

  it('propaga el error de la pasarela cuando no hay proveedor real conectado (gateway manual)', async () => {
    paymentRepo.findById.mockResolvedValue(basePayment);
    gatewayFactory.get.mockReturnValue({
      charge: jest.fn().mockRejectedValue(Object.assign(new Error('no implementado'), { statusCode: 501 })),
    });

    await expect(chargePayment.execute({ paymentId: 'pay-1', passengerId: 'p1', metodo: 'TARJETA' }))
      .rejects.toMatchObject({ statusCode: 501 });
  });

  it('marca el pago como PAGADO y notifica al conductor cuando la pasarela aprueba el cobro', async () => {
    paymentRepo.findById.mockResolvedValue(basePayment);
    paymentRepo.update.mockResolvedValue({ ...basePayment, estado: 'PAGADO', metodo: 'TARJETA' });
    gatewayFactory.get.mockReturnValue({
      charge: jest.fn().mockResolvedValue({ externalId: 'ext-1', status: 'APPROVED' }),
    });

    const result = await chargePayment.execute({ paymentId: 'pay-1', passengerId: 'p1', metodo: 'TARJETA' });

    expect(paymentRepo.update).toHaveBeenCalledWith('pay-1', { estado: 'PAGADO', metodo: 'TARJETA' });
    expect(socket.emitToUser).toHaveBeenCalledWith('driver-1', 'payment:confirmed', { paymentId: 'pay-1', bookingId: 'booking-1' });
    expect(result.estado).toBe('PAGADO');
  });
});
