'use strict';

let _io = null;

const init = (io) => { _io = io; };

// Cada socket se une a una room propia (user:<id>) al conectar,
// así podemos dirigir eventos a un usuario sin rastrear su socket.id.
const userRoom = (userId) => `user:${userId}`;

const emitToUser = (userId, event, payload) => {
  if (!_io || !userId) return;
  _io.to(userRoom(userId)).emit(event, payload);
};

const emitToUsers = (userIds, event, payload) => {
  userIds.filter(Boolean).forEach((id) => emitToUser(id, event, payload));
};

module.exports = { init, userRoom, emitToUser, emitToUsers };
