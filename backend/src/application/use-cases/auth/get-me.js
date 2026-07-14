const userRepo = require('../../../infrastructure/database/user.repository');
const AppError = require('../../../shared/errors/app-error');

const execute = async (userId) => {
  const user = await userRepo.findById(userId);
  if (!user) throw new AppError('Usuario no encontrado', 404);

  return {
    id:                user.id,
    firstName:         user.firstName,
    lastName:          user.lastName,
    identificacion:    user.identificacion,
    email:             user.email,
    phone:             user.phone,
    avatar:            user.avatar,
    role:              user.role,
    status:            user.status,
    emailVerified:     user.emailVerified,
    phoneVerified:     user.phoneVerified,
    canDrive:          user.canDrive,
    driverVerified:    user.driverVerified,
    vehicleRegistered: user.vehicleRegistered,
  };
};

module.exports = { execute };
