'use strict';

const pushService = require('../notifications/push.service');

let _io = null;

const init = (io) => { _io = io; };

// Cada socket se une a una room propia (user:<id>) al conectar,
// así podemos dirigir eventos a un usuario sin rastrear su socket.id.
const userRoom = (userId) => `user:${userId}`;

// Envía tanto el evento en tiempo real (si el socket está conectado) como una
// notificación push (si el usuario tiene token registrado y no atrapó el evento
// en vivo). Ambos canales son independientes: push no bloquea ni depende de
// que el socket esté conectado — así el usuario se entera aunque tenga la app cerrada.
const emitToUser = (userId, event, payload) => {
  if (!userId) return;
  if (_io) _io.to(userRoom(userId)).emit(event, payload);
  pushService.notifyEvent(userId, event, payload);
};

const emitToUsers = (userIds, event, payload) => {
  userIds.filter(Boolean).forEach((id) => emitToUser(id, event, payload));
};

module.exports = { init, userRoom, emitToUser, emitToUsers };
