const prisma = require('./prisma.client');

const create = (data) => prisma.upload.create({ data });

const findById = (id) => prisma.upload.findUnique({ where: { id } });

const findByUser = (userId, type) =>
  prisma.upload.findMany({
    where:   { userId, ...(type ? { type } : {}) },
    orderBy: { createdAt: 'desc' },
  });

const findLatestAvatar = (userId) =>
  prisma.upload.findFirst({
    where:   { userId, type: 'AVATAR', status: 'APPROVED' },
    orderBy: { createdAt: 'desc' },
  });

const updateStatus = (id, status) =>
  prisma.upload.update({ where: { id }, data: { status } });

const remove = (id) => prisma.upload.delete({ where: { id } });

// ── Admin: cola de revisión ────────────────────
const UPLOAD_INCLUDE_USER = {
  user: { select: { id: true, firstName: true, lastName: true, email: true } },
};

const findAllAdmin = ({ status, page = 1, limit = 20 }) =>
  prisma.upload.findMany({
    where:   { ...(status ? { status } : {}) },
    include: UPLOAD_INCLUDE_USER,
    orderBy: { createdAt: 'asc' },
    skip:    (page - 1) * limit,
    take:    limit,
  });

const countAllAdmin = ({ status }) =>
  prisma.upload.count({ where: { ...(status ? { status } : {}) } });

const findByIdWithUser = (id) =>
  prisma.upload.findUnique({ where: { id }, include: UPLOAD_INCLUDE_USER });

module.exports = {
  create, findById, findByUser, findLatestAvatar, updateStatus, remove,
  findAllAdmin, countAllAdmin, findByIdWithUser,
};
