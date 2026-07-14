const bcrypt    = require('../../../infrastructure/security/bcrypt.service');
const userRepo  = require('../../../infrastructure/database/user.repository');
const auditRepo = require('../../../infrastructure/database/audit.repository');
const AppError  = require('../../../shared/errors/app-error');

const execute = async (token, newPassword, meta = {}) => {
  const record = await userRepo.findPasswordReset(token);
  if (!record || record.used)        throw new AppError('Token inválido o ya utilizado', 400);
  if (record.expiresAt < new Date()) throw new AppError('Token expirado', 400);

  const hashedPassword = await bcrypt.hash(newPassword);

  await Promise.all([
    userRepo.update(record.userId, { password: hashedPassword }),
    userRepo.markPasswordResetUsed(record.id),
    userRepo.deleteAllRefreshTokens(record.userId),
  ]);

  auditRepo.log(record.userId, 'PASSWORD_CHANGE', meta);

  return { message: 'Contraseña actualizada. Por seguridad, todas las sesiones han sido cerradas.' };
};

module.exports = { execute };
