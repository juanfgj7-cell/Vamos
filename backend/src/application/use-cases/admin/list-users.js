const userRepo = require('../../../infrastructure/database/user.repository');

const execute = async ({ search, status, page = 1, limit = 20 }) => {
  const [users, total] = await Promise.all([
    userRepo.findAllAdmin({ search, status, page, limit }),
    userRepo.countAllAdmin({ search, status }),
  ]);

  return { data: users, total, page, limit, pages: Math.ceil(total / limit) };
};

module.exports = { execute };
