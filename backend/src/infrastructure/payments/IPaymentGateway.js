'use strict';

/**
 * Interfaz abstracta para pasarelas de pago.
 * Toda la lógica de negocio debe depender de esta interfaz, nunca de un proveedor concreto.
 * Para conectar un proveedor real (PayPhone, Kushki, Stripe, etc.) basta con extender esta
 * clase y registrarlo en payment-gateway.factory.js — nada más del código cambia.
 */
class IPaymentGateway {
  get nombre() { return 'IPaymentGateway'; }

  /**
   * Inicia/procesa un cobro con tarjeta o transferencia para un Payment ya existente.
   * @param {{ paymentId: string, monto: number, metodo: 'TARJETA'|'TRANSFERENCIA', metadata?: object }} datos
   * @returns {Promise<{ externalId: string, status: 'APPROVED'|'PENDING'|'REJECTED', raw?: object }>}
   */
  async charge(datos) {
    throw new Error(`${this.nombre}: charge no implementado`);
  }

  /**
   * Reembolsa un pago ya cobrado por esta pasarela.
   * @param {{ paymentId: string, externalId: string, monto: number }} datos
   * @returns {Promise<{ status: 'REFUNDED'|'FAILED', raw?: object }>}
   */
  async refund(datos) {
    throw new Error(`${this.nombre}: refund no implementado`);
  }
}

module.exports = IPaymentGateway;
