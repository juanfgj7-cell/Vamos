const jwt      = require('../../../infrastructure/security/jwt.service');
const userRepo = require('../../../infrastructure/database/user.repository');
const AppError = require('../../../shared/errors/app-error');

const REFRESH_TTL     = 7 * 24 * 60 * 60 * 1000;
const BLOCKED_STATUSES = new Set(['SUSPENDED', 'BANNED', 'DELETED']);

const execute = async (token) => {
  if (!token) throw new AppError('Refresh token requerido', 400);

  const stored = await userRepo.findRefreshToken(token);
  if (!stored || stored.expiresAt < new Date()) {
    throw new AppError('Refresh token inválido o expirado', 401);
  }

  try { jwt.verifyRefreshToken(token); }
  catch { throw new AppError('Refresh token inválido', 401); }

  const user = stored.user;

  // Verificación de status en cada renovación
  if (BLOCKED_STATUSES.has(user.status)) {
    await userRepo.deleteRefreshToken(token);
    throw new AppError('Acceso denegado', 403);
  }

  // Rotación: elimina el actual, genera uno nuevo
  await userRepo.deleteRefreshToken(token);

  const payload      = jwt.buildPayload(user);
  const accessToken  = jwt.generateAccessToken(payload);
  const refreshValue = jwt.generateRefreshToken({ id: user.id });
  await userRepo.createRefreshToken(user.id, refreshValue, new Date(Date.now() + REFRESH_TTL));

  return { accessToken, refreshToken: refreshValue };
};

module.exports = { execute };
