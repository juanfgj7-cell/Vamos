import { io, Socket } from 'socket.io-client';
import { env } from '../config/env';
import { tokenStorage } from '../api/tokenStorage';

let socket: Socket | null = null;

export const connectSocket = async (): Promise<Socket | null> => {
  const token = await tokenStorage.getAccessToken();
  if (!token) return null;

  if (socket?.connected) return socket;

  socket = io(env.SOCKET_URL, {
    auth: { token },
    transports: ['websocket'],
  });

  return socket;
};

export const disconnectSocket = () => {
  socket?.close();
  socket = null;
};

export const getSocket = () => socket;
