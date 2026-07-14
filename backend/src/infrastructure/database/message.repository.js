const prisma = require('./prisma.client');

const MESSAGE_INCLUDE = {
  sender: { select: { id: true, firstName: true, lastName: true, avatar: true } },
};

const create = (data) => prisma.message.create({ data, include: MESSAGE_INCLUDE });

const findByBooking = (bookingId) =>
  prisma.message.findMany({
    where:   { bookingId },
    include: MESSAGE_INCLUDE,
    orderBy: { createdAt: 'asc' },
  });

module.exports = { create, findByBooking };
