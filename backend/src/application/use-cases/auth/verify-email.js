const userRepo  = require('../../../infrastructure/database/user.repository');
const AppError  = require('../../../shared/errors/app-error');

const execute = async (token) => {
  if (!token) throw new AppError('Token requerido', 400);

  const record = await userRepo.findEmailVerification(token);
  if (!record) throw new AppError('Token de verificación inválido', 400);

  if (record.expiresAt < new Date()) {
    await userRepo.deleteEmailVerification(record.id);
    throw new AppError('Token de verificación expirado. Solicita uno nuevo.', 400);
  }

  // Al verificar el email, el usuario pasa a estado ACTIVE
  await Promise.all([
    userRepo.update(record.userId, {
      emailVerified: true,
      status: 'ACTIVE',
    }),
    userRepo.deleteEmailVerification(record.id),
  ]);

  return { message: 'Correo verificado exitosamente. Tu cuenta está activa.' };
};

module.exports = { execute };
