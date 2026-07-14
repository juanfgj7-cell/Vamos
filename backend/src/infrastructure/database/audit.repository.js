const UAParser = require('ua-parser-js');
const prisma    = require('./prisma.client');

const parseAgent = (userAgent) => {
  if (!userAgent) return { device: null, os: null };
  const ua     = new UAParser(userAgent).getResult();
  const device = ua.device.type || 'desktop';
  const os     = [ua.os.name, ua.os.version].filter(Boolean).join(' ') || null;
  return { device, os };
};

const log = async (userId, action, meta = {}) => {
  try {
    const { ipAddress, userAgent } = meta;
    const { device, os } = parseAgent(userAgent);

    await prisma.auditLog.create({
      data: {
        userId:    userId || null,
        action,
        ipAddress: ipAddress || null,
        userAgent: userAgent || null,
        device,
        os,
      },
    });
  } catch {
    // El fallo de audit nunca debe romper el flujo principal
  }
};

const findByUser = (userId, limit = 50) =>
  prisma.auditLog.findMany({
    where:   { userId },
    orderBy: { createdAt: 'desc' },
    take:    limit,
  });

module.exports = { log, findByUser };
