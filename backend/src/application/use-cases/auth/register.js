const crypto      = require('crypto');
const bcrypt      = require('../../../infrastructure/security/bcrypt.service');
const jwt         = require('../../../infrastructure/security/jwt.service');
const emailSvc    = require('../../../infrastructure/email/email.service');
const userRepo    = require('../../../infrastructure/database/user.repository');
const auditRepo   = require('../../../infrastructure/database/audit.repository');
const AppError    = require('../../../shared/errors/app-error');

const REFRESH_TTL = 7 * 24 * 60 * 60 * 1000;
const VERIFY_TTL  = 24 * 60 * 60 * 1000;

const execute = async ({ firstName, lastName, identificacion, email: userEmail, phone, password, avatar, acceptTerms }, meta = {}) => {
  const [byEmail, byPhone, byId] = await Promise.all([
    userRepo.findByEmail(userEmail),
    userRepo.findByPhone(phone),
    userRepo.findByIdentificacion(identificacion),
  ]);

  if (byEmail) throw new AppError('El correo ya está registrado', 409);
  if (byPhone) throw new AppError('El teléfono ya está registrado', 409);
  if (byId)    throw new AppError('El número de identificación ya está registrado', 409);

  const hashedPassword = await bcrypt.hash(password);
  const user = await userRepo.create({
    firstName,
    lastName,
    identificacion,
    email:    userEmail,
    phone,
    password: hashedPassword,
    avatar:   avatar ?? null,
    status:   'PENDING_EMAIL',
    // El validador ya garantiza acceptTerms === true antes de llegar aquí; se registra
    // el momento exacto de la aceptación como evidencia de consentimiento.
    termsAcceptedAt: acceptTerms ? new Date() : null,
  });

  // Correo de verificación — no se espera el envío (puede tardar minutos si el SMTP
  // está mal configurado o inaccesible); se dispara en segundo plano y su fallo se
  // ignora en silencio para no bloquear la respuesta del registro.
  try {
    const verifyToken = crypto.randomBytes(32).toString('hex');
    await userRepo.createEmailVerification(user.id, verifyToken, new Date(Date.now() + VERIFY_TTL));
    emailSvc.sendVerificationEmail(userEmail, verifyToken).catch(() => {});
  } catch { /* ignorar */ }

  const payload      = jwt.buildPayload(user);
  const accessToken  = jwt.generateAccessToken(payload);
  const refreshValue = jwt.generateRefreshToken({ id: user.id });
  await userRepo.createRefreshToken(user.id, refreshValue, new Date(Date.now() + REFRESH_TTL));

  auditRepo.log(user.id, 'REGISTER', meta);

  return { user: sanitize(user), accessToken, refreshToken: refreshValue };
};

const sanitize = (u) => ({
  id:               u.id,
  firstName:        u.firstName,
  lastName:         u.lastName,
  identificacion:   u.identificacion,
  email:            u.email,
  phone:            u.phone,
  avatar:           u.avatar,
  role:             u.role,
  status:           u.status,
  emailVerified:    u.emailVerified,
  phoneVerified:    u.phoneVerified,
  canDrive:         u.canDrive,
  driverVerified:   u.driverVerified,
  vehicleRegistered: u.vehicleRegistered,
});

module.exports = { execute };
