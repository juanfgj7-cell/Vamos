const tripRepo = require('../../../infrastructure/database/trip.repository');

const execute = async ({ ciudadOrigen, ciudadDestino, fecha, minAsientos, page, limit }) => {
  const filters = { ciudadOrigen, ciudadDestino, fecha, minAsientos, page, limit };

  const [trips, total] = await Promise.all([
    tripRepo.search(filters),
    tripRepo.countSearch(filters),
  ]);

  return {
    data:    trips,
    total,
    page:    page  || 1,
    limit:   limit || 20,
    pages:   Math.ceil(total / (limit || 20)),
  };
};

module.exports = { execute };
