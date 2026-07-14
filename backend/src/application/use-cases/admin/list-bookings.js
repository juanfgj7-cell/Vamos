const bookingRepo = require('../../../infrastructure/database/booking.repository');

const execute = async ({ estado, page = 1, limit = 20 }) => {
  const [bookings, total] = await Promise.all([
    bookingRepo.findAllAdmin({ estado, page, limit }),
    bookingRepo.countAllAdmin({ estado }),
  ]);

  return { data: bookings, total, page, limit, pages: Math.ceil(total / limit) };
};

module.exports = { execute };
