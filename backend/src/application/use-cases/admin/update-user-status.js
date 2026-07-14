const userRepo  = require('../../../infrastructure/database/user.repository');
const auditRepo = require('../../../infrastructure/database/audit.repository');
const AppError  = require('../../../shared/errors/app-error');

const RESTRICTED = new Set(['SUSPENDED', 'BANNED']);

const execute = async ({ userId, status, adminId }, meta = {}) => {
  const user = await userRepo.findById(userId);
  if (!user) throw new AppError('Usuario no encontrado', 404);
  if (user.role === 'ADMIN') throw new AppError('No puedes cambiar el estado de otro administrador', 403);

  const updated = await userRepo.update(userId, { status });

  // Suspender/banear invalida todas las sesiones activas del usuario
  if (RESTRICTED.has(status)) {
    await userRepo.deleteAllRefreshTokens(userId);
  }

  auditRepo.log(adminId, 'PROFILE_UPDATE', meta);

  return {
    id: updated.id, firstName: updated.firstName, lastName: updated.lastName,
    email: updated.email, status: updated.status,
  };
};

module.exports = { execute };
