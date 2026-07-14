const jwt = require('../../infrastructure/security/jwt.service');

const BLOCKED_STATUSES = new Set(['SUSPENDED', 'BANNED', 'DELETED']);

// Autentica el handshake de socket.io con el mismo access token JWT que usa la API REST.
// El cliente debe conectar con: io(url, { auth: { token: accessToken } })
const authenticateSocket = (socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) return next(new Error('No autorizado. Token requerido.'));

  try {
    const decoded = jwt.verifyAccessToken(token);
    if (BLOCKED_STATUSES.has(decoded.status)) {
      return next(new Error('Acceso denegado. Tu cuenta ha sido restringida.'));
    }
    socket.userId = decoded.id;
    next();
  } catch {
    next(new Error('Token inválido o expirado'));
  }
};

module.exports = { authenticateSocket };
