const socketService  = require('../../infrastructure/realtime/socket.service');
const { authenticateSocket } = require('./socket-auth.middleware');
const sendMessageUC  = require('../../application/use-cases/messages/send-message');
const emitLocationUC = require('../../application/use-cases/tracking/emit-location');

const attach = (io) => {
  socketService.init(io);
  io.use(authenticateSocket);

  io.on('connection', (socket) => {
    socket.join(socketService.userRoom(socket.userId));
    console.log(`Socket conectado: ${socket.id} (user: ${socket.userId})`);

    // El emisor recibe el mensaje persistido por el ack; el destinatario lo recibe
    // como evento push 'chat:message' (emitido desde el propio use case).
    socket.on('chat:send', async ({ bookingId, contenido } = {}, ack) => {
      try {
        const message = await sendMessageUC.execute({ bookingId, senderId: socket.userId, contenido });
        if (typeof ack === 'function') ack({ success: true, data: message });
      } catch (err) {
        if (typeof ack === 'function') ack({ success: false, message: err.message });
      }
    });

    // El conductor emite su posición mientras el viaje está EN_CURSO; se retransmite
    // a los pasajeros con reserva aceptada sin persistir nada.
    socket.on('trip:location', async ({ tripId, lat, lng } = {}, ack) => {
      try {
        await emitLocationUC.execute({ tripId, driverId: socket.userId, lat, lng });
        if (typeof ack === 'function') ack({ success: true });
      } catch (err) {
        if (typeof ack === 'function') ack({ success: false, message: err.message });
      }
    });

    socket.on('disconnect', () => {
      console.log(`Socket desconectado: ${socket.id} (user: ${socket.userId})`);
    });
  });
};

module.exports = { attach };
