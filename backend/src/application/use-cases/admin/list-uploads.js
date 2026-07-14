const uploadRepo = require('../../../infrastructure/database/upload.repository');

const execute = async ({ status = 'PENDING', page = 1, limit = 20 }) => {
  const [uploads, total] = await Promise.all([
    uploadRepo.findAllAdmin({ status, page, limit }),
    uploadRepo.countAllAdmin({ status }),
  ]);

  return { data: uploads, total, page, limit, pages: Math.ceil(total / limit) };
};

module.exports = { execute };
