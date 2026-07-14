const jwt      = require('../../../infrastructure/security/jwt.service');
const AppError = require('../../../shared/errors/app-error');

const BLOCKED_STATUSES = new Set(['SUSPENDED', 'BANNED', 'DELETED']);

const authenticate = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return next(new AppError('No autorizado. Token requerido.', 401));
  }

  const token = header.split(' ')[1];
  try {
    const decoded = jwt.verifyAccessToken(token);

    // El status viene en el payload; bloquea usuarios suspendidos/baneados
    if (BLOCKED_STATUSES.has(decoded.status)) {
      return next(new AppError('Acceso denegado. Tu cuenta ha sido restringida.', 403));
    }

    req.user = decoded;
    next();
  } catch {
    next(new AppError('Token inválido o expirado', 401));
  }
};

module.exports = { authenticate };
