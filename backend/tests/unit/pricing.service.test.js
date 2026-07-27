const pricing = require('../../src/infrastructure/services/pricing.service');

describe('pricing.service.calcular', () => {
  it('calcula el 10% de comisión por defecto sobre el total pagado', () => {
    const result = pricing.calcular(10, 4);
    expect(result.totalPagado).toBe(40);
    expect(result.comisionPlataforma).toBe(4);
    expect(result.montoNeto).toBe(36);
  });

  it('redondea a 2 decimales', () => {
    const result = pricing.calcular(3.33, 3);
    expect(result.totalPagado).toBe(9.99);
    expect(result.comisionPlataforma).toBe(1);
    expect(result.montoNeto).toBe(8.99);
  });

  it('asume 1 asiento si no se especifica', () => {
    const result = pricing.calcular(15);
    expect(result.asientos).toBe(1);
    expect(result.totalPagado).toBe(15);
  });
});

describe('pricing.service.calcularPrecioTramo', () => {
  it('devuelve el precio completo cuando no hay paradas de tramo', () => {
    expect(pricing.calcularPrecioTramo(20, null, null, 3)).toBe(20);
  });

  it('usa precioDesdeOrigen explícito cuando ambas paradas lo tienen', () => {
    const origen = { orden: 0, precioDesdeOrigen: 0 };
    const destino = { orden: 2, precioDesdeOrigen: 12 };
    expect(pricing.calcularPrecioTramo(20, origen, destino, 3)).toBe(12);
  });

  it('prorratea proporcionalmente por segmentos cuando no hay precio explícito', () => {
    // 3 paradas = 2 segmentos totales; reservar 1 de 2 segmentos = mitad del precio
    const origen = { orden: 0 };
    const destino = { orden: 1 };
    expect(pricing.calcularPrecioTramo(20, origen, destino, 3)).toBe(10);
  });
});
