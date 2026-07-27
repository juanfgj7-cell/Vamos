'use strict';

const IPaymentGateway = require('../IPaymentGateway');
const AppError        = require('../../../shared/errors/app-error');

/**
 * Proveedor por defecto: sin pasarela real conectada.
 * Refleja el modelo económico actual de VAMOS — el conductor cobra en efectivo y
 * confirma manualmente vía POST /payments/:id/confirm. TARJETA/TRANSFERENCIA están
 * modeladas en el schema (Payment.metodo) para cuando se conecte un proveedor real,
 * pero este gateway responde con un error explícito en vez de fingir que cobró algo.
 */
class ManualGateway extends IPaymentGateway {
  get nombre() { return 'Manual (efectivo, sin pasarela)'; }

  async charge({ metodo }) {
    throw new AppError(
      `No hay una pasarela de pago configurada para cobros con ${metodo}. ` +
      'Configura PAYMENT_GATEWAY con un proveedor real (ver infrastructure/payments) ' +
      'o usa efectivo con confirmación manual (POST /payments/:id/confirm).',
      501,
    );
  }

  async refund() {
    throw new AppError('No hay una pasarela de pago configurada para procesar reembolsos automáticos.', 501);
  }
}

module.exports = ManualGateway;
