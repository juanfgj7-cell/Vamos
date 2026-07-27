const userRepo = require('../../../infrastructure/database/user.repository');
const AppError = require('../../../shared/errors/app-error');

// pushToken null/vacío = el cliente se desregistra (logout, permiso revocado, etc.)
const execute = async (userId, pushToken) => {
  const user = await userRepo.findById(userId);
  if (!user) throw new AppError('Usuario no encontrado', 404);

  await userRepo.update(userId, { pushToken: pushToken || null });
  return { message: pushToken ? 'Token de notificaciones registrado' : 'Token de notificaciones eliminado' };
};

module.exports = { execute };
