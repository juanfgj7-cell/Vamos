'use strict';

// Notificaciones push vía Expo Push API (https://exp.host/--/api/v2/push/send).
// No requiere credenciales FCM/APNs propias en el flujo estándar de Expo: basta con
// el "Expo push token" que el cliente registra en POST /api/v1/auth/push-token.
// Si el usuario no tiene token guardado (no instaló la app o no dio permiso), se ignora.

const userRepo = require('../database/user.repository');

const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';

// Traduce cada evento de dominio (los mismos que viajan por Socket.io) a un
// título/cuerpo legible. Si un evento no está aquí, simplemente no se envía push.
const EVENT_MESSAGES = {
  'booking:created':  () => ({ title: 'Nueva solicitud de reserva', body: 'Un pasajero quiere reservar un asiento en tu viaje.' }),
  'booking:accepted': () => ({ title: 'Reserva aceptada', body: 'El conductor aceptó tu solicitud de reserva.' }),
  'booking:rejected': () => ({ title: 'Reserva rechazada', body: 'El conductor rechazó tu solicitud de reserva.' }),
  'booking:cancelled': () => ({ title: 'Reserva cancelada', body: 'Se canceló una reserva de tu viaje.' }),
  'trip:started':   () => ({ title: 'El viaje comenzó', body: 'El conductor inició el viaje.' }),
  'trip:finalized': (p) => ({ title: 'Viaje finalizado', body: `El viaje terminó. Pago pendiente: $${Number(p?.monto ?? 0).toFixed(2)}.` }),
  'trip:cancelled': () => ({ title: 'Viaje cancelado', body: 'El conductor canceló el viaje.' }),
  'payment:confirmed': () => ({ title: 'Pago confirmado', body: 'El conductor confirmó que recibió tu pago.' }),
  'payment:rejected':  () => ({ title: 'Pago marcado como fallido', body: 'El conductor marcó tu pago como no recibido.' }),
  'chat:message': (p) => ({ title: p?.sender ? `${p.sender.firstName}` : 'Nuevo mensaje', body: p?.contenido ?? 'Tienes un mensaje nuevo.' }),
};

// fetch global está disponible desde Node 18+
const sendPush = async (expoPushToken, title, body, data = {}) => {
  if (!expoPushToken) return;

  await fetch(EXPO_PUSH_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ to: expoPushToken, title, body, data, sound: 'default' }),
  });
};

// Se invoca desde socket.service junto a cada emitToUser — así cualquier evento
// de dominio nuevo obtiene push automáticamente con solo agregarlo a EVENT_MESSAGES,
// sin tocar cada caso de uso.
const notifyEvent = async (userId, event, payload) => {
  try {
    const build = EVENT_MESSAGES[event];
    if (!build || !userId) return;

    const user = await userRepo.findById(userId);
    if (!user?.pushToken) return;

    const { title, body } = build(payload);
    await sendPush(user.pushToken, title, body, { event, ...payload });
  } catch (err) {
    // Nunca debe romper el flujo principal (emisión de eventos en tiempo real)
    console.error('[Push] Error enviando notificación:', err.message);
  }
};

module.exports = { sendPush, notifyEvent };
