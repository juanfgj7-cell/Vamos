const registerUC       = require('../../../application/use-cases/auth/register');
const loginUC          = require('../../../application/use-cases/auth/login');
const refreshTokenUC   = require('../../../application/use-cases/auth/refresh-token');
const verifyEmailUC    = require('../../../application/use-cases/auth/verify-email');
const forgotPasswordUC = require('../../../application/use-cases/auth/forgot-password');
const resetPasswordUC  = require('../../../application/use-cases/auth/reset-password');
const logoutUC         = require('../../../application/use-cases/auth/logout');
const getMeUC          = require('../../../application/use-cases/auth/get-me');
const savePushTokenUC  = require('../../../application/use-cases/auth/save-push-token');

const wrap = (fn) => async (req, res, next) => {
  try { await fn(req, res, next); } catch (err) { next(err); }
};

// Extrae metadatos del request para el audit log
const getMeta = (req) => ({
  ipAddress: req.ip || req.headers['x-forwarded-for']?.split(',')[0]?.trim(),
  userAgent: req.headers['user-agent'],
});

const register = wrap(async (req, res) => {
  const avatarPath = req.file ? `/uploads/avatars/${req.file.filename}` : null;
  const { confirmPassword, ...fields } = req.body;
  const result = await registerUC.execute({ ...fields, avatar: avatarPath }, getMeta(req));
  res.status(201).json({ success: true, data: result });
});

const login = wrap(async (req, res) => {
  const result = await loginUC.execute(req.body, getMeta(req));
  res.json({ success: true, data: result });
});

const refreshToken = wrap(async (req, res) => {
  const result = await refreshTokenUC.execute(req.body.refreshToken);
  res.json({ success: true, data: result });
});

const verifyEmail = wrap(async (req, res) => {
  const result = await verifyEmailUC.execute(req.query.token);
  res.json({ success: true, data: result });
});

const forgotPassword = wrap(async (req, res) => {
  const result = await forgotPasswordUC.execute(req.body.email);
  res.json({ success: true, data: result });
});

const resetPassword = wrap(async (req, res) => {
  const result = await resetPasswordUC.execute(req.body.token, req.body.password, getMeta(req));
  res.json({ success: true, data: result });
});

const logout = wrap(async (req, res) => {
  const result = await logoutUC.execute(req.body.refreshToken, req.user.id, getMeta(req));
  res.json({ success: true, data: result });
});

const logoutAll = wrap(async (req, res) => {
  const result = await logoutUC.executeAll(req.user.id, getMeta(req));
  res.json({ success: true, data: result });
});

const me = wrap(async (req, res) => {
  const result = await getMeUC.execute(req.user.id);
  res.json({ success: true, data: result });
});

const savePushToken = wrap(async (req, res) => {
  const result = await savePushTokenUC.execute(req.user.id, req.body.pushToken);
  res.json({ success: true, data: result });
});

module.exports = { register, login, refreshToken, verifyEmail, forgotPassword, resetPassword, logout, logoutAll, me, savePushToken };
