const paymentRepo   = require('../../../infrastructure/database/payment.repository');
const gatewayFactory = require('../../../infrastructure/payments/payment-gateway.factory');
const socket         = require('../../../infrastructure/realtime/socket.service');
const AppError       = require('../../../shared/errors/app-error');

const CHARGEABLE_METHODS = new Set(['TARJETA', 'TRANSFERENCIA']);

// Cobro automático vía la pasarela configurada (PAYMENT_GATEWAY). Con el proveedor
// 'manual' por defecto esto siempre responde 501 — ver providers/manual.provider.js.
const execute = async ({ paymentId, passengerId, metodo }) => {
  if (!CHARGEABLE_METHODS.has(metodo)) {
    throw new AppError(`Método de cobro inválido: ${metodo}. Usa TARJETA o TRANSFERENCIA (EFECTIVO se confirma manualmente).`, 400);
  }

  const payment = await paymentRepo.findById(paymentId);
  if (!payment) throw new AppError('Pago no encontrado', 404);
  if (payment.booking.passenger.id !== passengerId) {
    throw new AppError('Solo el pasajero de la reserva puede pagar este pago', 403);
  }
  if (payment.estado !== 'PENDIENTE') {
    throw new AppError(`El pago ya está en estado ${payment.estado}`, 400);
  }

  const gateway = gatewayFactory.get();
  const result = await gateway.charge({ paymentId, monto: payment.monto, metodo });

  const nuevoEstado = result.status === 'APPROVED' ? 'PAGADO' : payment.estado;
  const updated = await paymentRepo.update(paymentId, { estado: nuevoEstado, metodo });

  if (nuevoEstado === 'PAGADO') {
    socket.emitToUser(payment.booking.trip.driver.id, 'payment:confirmed', {
      paymentId, bookingId: payment.bookingId,
    });
  }

  return updated;
};

module.exports = { execute };
