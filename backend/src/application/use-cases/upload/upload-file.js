const uploadRepo = require('../../../infrastructure/database/upload.repository');
const userRepo   = require('../../../infrastructure/database/user.repository');
const auditRepo  = require('../../../infrastructure/database/audit.repository');
const AppError   = require('../../../shared/errors/app-error');

const AVATAR_TYPES = new Set(['AVATAR']);

// Sube un archivo y registra los metadatos en la tabla Upload.
// El archivo binario ya fue guardado en disco por multer antes de llegar aquí.
const execute = async ({ userId, file, type }, meta = {}) => {
  if (!file) throw new AppError('No se recibió ningún archivo', 400);

  const url      = `/uploads/${type === 'AVATAR' ? 'avatars' : 'documents'}/${file.filename}`;
  const status   = AVATAR_TYPES.has(type) ? 'APPROVED' : 'PENDING';

  const upload = await uploadRepo.create({
    userId,
    type,
    url,
    filename: file.filename,
    mimeType: file.mimetype,
    size:     file.size,
    status,
  });

  // Si es avatar, actualizar el campo avatar del usuario directamente
  if (type === 'AVATAR') {
    await userRepo.update(userId, { avatar: url });
    if (meta.action !== false) auditRepo.log(userId, 'PROFILE_UPDATE', meta);
  }

  return upload;
};

module.exports = { execute };
