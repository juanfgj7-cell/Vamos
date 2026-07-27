'use strict';

let _instancia = null;

/**
 * Retorna la pasarela de pago configurada (singleton).
 * Cambia PAYMENT_GATEWAY en .env para cambiar de proveedor sin tocar ninguna lógica de negocio
 * — mismo patrón que infrastructure/maps/map-provider.factory.js.
 *
 * Proveedores disponibles:
 *   manual (default) — sin pasarela real; el flujo es efectivo + confirmación manual
 *
 * Para conectar un proveedor real (PayPhone, Kushki, Stripe...):
 *   1. Crear infrastructure/payments/providers/<nombre>.provider.js extendiendo IPaymentGateway
 *   2. Agregar su caso al switch de abajo
 *   3. Setear PAYMENT_GATEWAY=<nombre> y sus credenciales en .env
 */
const get = () => {
  if (_instancia) return _instancia;

  const nombre = (process.env.PAYMENT_GATEWAY || 'manual').toLowerCase();

  switch (nombre) {
    case 'manual':
    default: {
      const ManualGateway = require('./providers/manual.provider');
      _instancia = new ManualGateway();
    }
  }

  console.log(`[Payments] Pasarela activa: ${_instancia.nombre}`);
  return _instancia;
};

// Permite inyectar un proveedor alternativo en tests sin alterar el env
const set = (proveedor) => { _instancia = proveedor; };

const reset = () => { _instancia = null; };

module.exports = { get, set, reset };
