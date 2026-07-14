const tripRepo = require('../../../infrastructure/database/trip.repository');

const execute = async ({ estado, page = 1, limit = 20 }) => {
  const [trips, total] = await Promise.all([
    tripRepo.findAllAdmin({ estado, page, limit }),
    tripRepo.countAllAdmin({ estado }),
  ]);

  return { data: trips, total, page, limit, pages: Math.ceil(total / limit) };
};

module.exports = { execute };
