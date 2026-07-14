// Expo inlina automáticamente las variables que empiezan con EXPO_PUBLIC_ en el bundle.
// En un dispositivo físico (Expo Go) "localhost" apunta al propio teléfono, no a tu PC:
// usa la IP de tu red local (ej. 192.168.1.50) en EXPO_PUBLIC_API_URL / EXPO_PUBLIC_SOCKET_URL.
const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000/api/v1';
const SOCKET_URL = process.env.EXPO_PUBLIC_SOCKET_URL ?? 'http://localhost:3000';

export const env = { API_URL, SOCKET_URL };
