const prisma = require('./prisma.client');

// Filtro base: excluye usuarios eliminados (soft delete)
const ACTIVE_FILTER = { deletedAt: null };

// ── User ──────────────────────────────────────
const findByEmail          = (email)          => prisma.user.findFirst({ where: { email,          ...ACTIVE_FILTER } });
const findByPhone          = (phone)          => prisma.user.findFirst({ where: { phone,          ...ACTIVE_FILTER } });
const findById             = (id)             => prisma.user.findFirst({ where: { id,             ...ACTIVE_FILTER } });
const findByIdentificacion = (identificacion) => prisma.user.findFirst({ where: { identificacion, ...ACTIVE_FILTER } });

const create = (data)      => prisma.user.create({ data });
const update = (id, data)  => prisma.user.update({ where: { id }, data });

// Soft delete: marca deletedAt y cambia status a DELETED
const softDelete = (id) =>
  prisma.user.update({
    where: { id },
    data: { deletedAt: new Date(), status: 'DELETED' },
  });

// ── Refresh Tokens ────────────────────────────
const createRefreshToken = (userId, token, expiresAt) =>
  prisma.refreshToken.create({ data: { userId, token, expiresAt } });

const findRefreshToken = (token) =>
  prisma.refreshToken.findUnique({ where: { token }, include: { user: true } });

const deleteRefreshToken = (token) =>
  prisma.refreshToken.deleteMany({ where: { token } });

const deleteAllRefreshTokens = (userId) =>
  prisma.refreshToken.deleteMany({ where: { userId } });

// ── Email Verification ────────────────────────
const createEmailVerification = async (userId, token, expiresAt) => {
  await prisma.emailVerification.deleteMany({ where: { userId } });
  return prisma.emailVerification.create({ data: { userId, token, expiresAt } });
};

const findEmailVerification = (token) =>
  prisma.emailVerification.findUnique({ where: { token } });

const deleteEmailVerification = (id) =>
  prisma.emailVerification.deleteMany({ where: { id } });

// ── Password Reset ────────────────────────────
const createPasswordReset = async (userId, token, expiresAt) => {
  await prisma.passwordReset.deleteMany({ where: { userId } });
  return prisma.passwordReset.create({ data: { userId, token, expiresAt } });
};

const findPasswordReset = (token) =>
  prisma.passwordReset.findUnique({ where: { token } });

const markPasswordResetUsed = (id) =>
  prisma.passwordReset.update({ where: { id }, data: { used: true } });

module.exports = {
  findByEmail, findByPhone, findById, findByIdentificacion,
  create, update, softDelete,
  createRefreshToken, findRefreshToken, deleteRefreshToken, deleteAllRefreshTokens,
  createEmailVerification, findEmailVerification, deleteEmailVerification,
  createPasswordReset, findPasswordReset, markPasswordResetUsed,
};
