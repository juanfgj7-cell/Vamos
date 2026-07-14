const uploadRepo = require('../../../infrastructure/database/upload.repository');
const userRepo   = require('../../../infrastructure/database/user.repository');
const auditRepo  = require('../../../infrastructure/database/audit.repository');
const AppError   = require('../../../shared/errors/app-error');

const execute = async ({ uploadId, status, adminId }, meta = {}) => {
  const upload = await uploadRepo.findByIdWithUser(uploadId);
  if (!upload) throw new AppError('Documento no encontrado', 404);
  if (upload.status !== 'PENDING') throw new AppError(`El documento ya fue revisado (${upload.status})`, 400);

  const updated = await uploadRepo.updateStatus(uploadId, status);

  // Aprobar la licencia de conducir activa driverVerified en el usuario
  if (status === 'APPROVED' && upload.type === 'DRIVER_LICENSE') {
    await userRepo.update(upload.userId, { driverVerified: true });
  }

  auditRepo.log(adminId, 'PROFILE_UPDATE', meta);

  return updated;
};

module.exports = { execute };
