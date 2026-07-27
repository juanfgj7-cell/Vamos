// Mismo catálogo de eventos que backend/src/infrastructure/notifications/push.service.js —
// se usa para mostrar un Alert in-app cuando el evento llega mientras la app está abierta
// (la notificación push cubre el caso de app cerrada/en background).
export const DOMAIN_EVENTS = [
  'booking:created',
  'booking:accepted',
  'booking:rejected',
  'booking:cancelled',
  'trip:started',
  'trip:finalized',
  'trip:cancelled',
  'payment:confirmed',
  'payment:rejected',
] as const;

export type DomainEvent = (typeof DOMAIN_EVENTS)[number];

export const EVENT_MESSAGES: Record<DomainEvent, (payload: any) => { title: string; body: string }> = {
  'booking:created':   () => ({ title: 'Nueva solicitud de reserva', body: 'Un pasajero quiere reservar un asiento en tu viaje.' }),
  'booking:accepted':  () => ({ title: 'Reserva aceptada', body: 'El conductor aceptó tu solicitud de reserva.' }),
  'booking:rejected':  () => ({ title: 'Reserva rechazada', body: 'El conductor rechazó tu solicitud de reserva.' }),
  'booking:cancelled': () => ({ title: 'Reserva cancelada', body: 'Se canceló una reserva.' }),
  'trip:started':      () => ({ title: 'El viaje comenzó', body: 'El conductor inició el viaje.' }),
  'trip:finalized':    (p) => ({ title: 'Viaje finalizado', body: `El viaje terminó. Pago pendiente: $${Number(p?.monto ?? 0).toFixed(2)}.` }),
  'trip:cancelled':    () => ({ title: 'Viaje cancelado', body: 'El conductor canceló el viaje.' }),
  'payment:confirmed': () => ({ title: 'Pago confirmado', body: 'El conductor confirmó que recibió tu pago.' }),
  'payment:rejected':  () => ({ title: 'Pago marcado como fallido', body: 'El conductor marcó tu pago como no recibido.' }),
};
