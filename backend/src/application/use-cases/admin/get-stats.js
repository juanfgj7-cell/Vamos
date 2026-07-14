const statsRepo = require('../../../infrastructure/database/stats.repository');

const execute = () => statsRepo.getDashboardStats();

module.exports = { execute };
