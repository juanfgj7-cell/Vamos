const crypto    = require('crypto');
const userRepo  = require('../../../infrastructure/database/user.repository');
const emailSvc  = require('../../../infrastructure/email/email.service');

const RESET_TTL = 60 * 60 * 1000; // 1 hora
const RESPONSE  = { message: 'Si el correo existe, recibirás un enlace de recuperación' };

const execute = async (userEmail) => {
  const user = await userRepo.findByEmail(userEmail);
  // Respuesta genérica para evitar enumeración de correos
  if (!user) return RESPONSE;

  const token = crypto.randomBytes(32).toString('hex');
  await userRepo.createPasswordReset(user.id, token, new Date(Date.now() + RESET_TTL));

  try { await emailSvc.sendPasswordResetEmail(userEmail, token); }
  catch { /* fallo silencioso */ }

  return RESPONSE;
};

module.exports = { execute };
