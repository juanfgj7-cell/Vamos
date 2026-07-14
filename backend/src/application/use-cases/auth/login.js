const bcrypt    = require('../../../infrastructure/security/bcrypt.service');
const jwt       = require('../../../infrastructure/security/jwt.service');
const userRepo  = require('../../../infrastructure/database/user.repository');
const auditRepo = require('../../../infrastructure/database/audit.repository');
const AppError  = require('../../../shared/errors/app-error');

const REFRESH_TTL = 7 * 24 * 60 * 60 * 1000;

const BLOCKED_STATUSES = new Set(['SUSPENDED', 'BANNED', 'DELETED']);

const STATUS_MESSAGES = {
  SUSPENDED: 'Tu cuenta ha sido suspendida. Contacta al soporte.',
  BANNED:    'Tu cuenta ha sido bloqueada permanentemente.',
  DELETED:   'Credenciales inválidas',
};

const execute = async ({ email, password }, meta = {}) => {
  const user = await userRepo.findByEmail(email);
  if (!user) throw new AppError('Credenciales inválidas', 401);

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) throw new AppError('Credenciales inválidas', 401);

  if (BLOCKED_STATUSES.has(user.status)) {
    throw new AppError(STATUS_MESSAGES[user.status] || 'Acceso denegado', 403);
  }

  const payload      = jwt.buildPayload(user);
  const accessToken  = jwt.generateAccessToken(payload);
  const refreshValue = jwt.generateRefreshToken({ id: user.id });
  await userRepo.createRefreshToken(user.id, refreshValue, new Date(Date.now() + REFRESH_TTL));

  auditRepo.log(user.id, 'LOGIN', meta);

  return {
    user: {
      id:               user.id,
      firstName:        user.firstName,
      lastName:         user.lastName,
      email:            user.email,
      phone:            user.phone,
      avatar:           user.avatar,
      role:             user.role,
      status:           user.status,
      emailVerified:    user.emailVerified,
      phoneVerified:    user.phoneVerified,
      canDrive:         user.canDrive,
      driverVerified:   user.driverVerified,
      vehicleRegistered: user.vehicleRegistered,
    },
    accessToken,
    refreshToken: refreshValue,
  };
};

module.exports = { execute };
