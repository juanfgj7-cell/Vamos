const uploadRepo = require('../../../infrastructure/database/upload.repository');

// Devuelve, por tipo de documento, el upload más reciente del usuario (el que
// determina su estado actual de verificación) — no el historial completo.
const execute = async (userId) => {
  const uploads = await uploadRepo.findByUser(userId);

  const latestByType = {};
  for (const upload of uploads) {
    if (!latestByType[upload.type]) latestByType[upload.type] = upload;
  }

  return Object.values(latestByType);
};

module.exports = { execute };
