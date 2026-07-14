const userRepo  = require('../../../infrastructure/database/user.repository');
const auditRepo = require('../../../infrastructure/database/audit.repository');
const AppError  = require('../../../shared/errors/app-error');

// Cierra la sesión actual eliminando el refresh token
const execute = async (refreshToken, userId, meta = {}) => {
  if (!refreshToken) throw new AppError('Refresh token requerido', 400);
  await userRepo.deleteRefreshToken(refreshToken);
  auditRepo.log(userId, 'LOGOUT', meta);
  return { message: 'Sesión cerrada exitosamente' };
};

// Cierra todas las sesiones del usuario
const executeAll = async (userId, meta = {}) => {
  await userRepo.deleteAllRefreshTokens(userId);
  auditRepo.log(userId, 'LOGOUT', meta);
  return { message: 'Todas las sesiones han sido cerradas' };
};

module.exports = { execute, executeAll };
