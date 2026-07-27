const gatewayFactory = require('../../src/infrastructure/payments/payment-gateway.factory');
const ManualGateway = require('../../src/infrastructure/payments/providers/manual.provider');

describe('payment-gateway.factory', () => {
  const originalEnv = process.env.PAYMENT_GATEWAY;

  afterEach(() => {
    gatewayFactory.reset();
    process.env.PAYMENT_GATEWAY = originalEnv;
  });

  it('usa el proveedor manual por defecto cuando no hay PAYMENT_GATEWAY configurado', () => {
    delete process.env.PAYMENT_GATEWAY;
    gatewayFactory.reset();
    expect(gatewayFactory.get()).toBeInstanceOf(ManualGateway);
  });

  it('cachea la instancia (singleton) entre llamadas', () => {
    gatewayFactory.reset();
    const first = gatewayFactory.get();
    const second = gatewayFactory.get();
    expect(first).toBe(second);
  });

  it('permite inyectar un proveedor alternativo para tests', () => {
    const fake = { nombre: 'Fake', charge: jest.fn() };
    gatewayFactory.set(fake);
    expect(gatewayFactory.get()).toBe(fake);
  });
});

describe('ManualGateway (proveedor por defecto)', () => {
  it('charge() rechaza explícitamente en vez de fingir un cobro exitoso', async () => {
    const gateway = new ManualGateway();
    await expect(gateway.charge({ metodo: 'TARJETA' })).rejects.toMatchObject({ statusCode: 501 });
  });

  it('refund() también rechaza explícitamente', async () => {
    const gateway = new ManualGateway();
    await expect(gateway.refund({})).rejects.toMatchObject({ statusCode: 501 });
  });
});
