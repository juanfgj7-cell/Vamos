const socketService = require('../../infrastructure/realtime/socket.service');
const { authenticateSocket } = require('./socket-auth.middleware');

const attach = (io) => {
  socketService.init(io);
  io.use(authenticateSocket);

  io.on('connection', (socket) => {
    socket.join(socketService.userRoom(socket.userId));
    console.log(`Socket conectado: ${socket.id} (user: ${socket.userId})`);

    socket.on('disconnect', () => {
      console.log(`Socket desconectado: ${socket.id} (user: ${socket.userId})`);
    });
  });
};

module.exports = { attach };
