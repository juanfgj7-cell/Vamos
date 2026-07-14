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

module.exports = { create, findById, findByUser, findLatestAvatar, updateStatus, remove };
