require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const socketGateway = require('./interfaces/socket/socket.gateway');

const PORT = process.env.PORT || 3000;

const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: process.env.CORS_ORIGINS?.split(',') || '*' },
});

socketGateway.attach(io);

server.listen(PORT, () => {
  console.log(`VAMOS API corriendo en puerto ${PORT}`);
});
