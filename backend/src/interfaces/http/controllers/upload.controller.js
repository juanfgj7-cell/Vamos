const uploadFileUC     = require('../../../application/use-cases/upload/upload-file');
const listMyUploadsUC  = require('../../../application/use-cases/upload/list-my-uploads');

const wrap = (fn) => async (req, res, next) => {
  try { await fn(req, res, next); } catch (err) { next(err); }
};

const getMeta = (req) => ({
  ipAddress: req.ip || req.headers['x-forwarded-for']?.split(',')[0]?.trim(),
  userAgent: req.headers['user-agent'],
});

// POST /api/v1/uploads/avatar
const uploadAvatar = wrap(async (req, res) => {
  const result = await uploadFileUC.execute(
    { userId: req.user.id, file: req.file, type: 'AVATAR' },
    getMeta(req),
  );
  res.status(201).json({ success: true, data: result });
});

// POST /api/v1/uploads/document/:type
const uploadDocument = wrap(async (req, res) => {
  const VALID_TYPES = ['ID_DOCUMENT', 'DRIVER_LICENSE', 'VEHICLE_REGISTRATION', 'VEHICLE_INSURANCE'];
  const type = req.params.type?.toUpperCase();

  if (!VALID_TYPES.includes(type)) {
    return res.status(400).json({ success: false, message: `Tipo inválido. Tipos permitidos: ${VALID_TYPES.join(', ')}` });
  }

  const result = await uploadFileUC.execute(
    { userId: req.user.id, file: req.file, type },
    getMeta(req),
  );
  res.status(201).json({ success: true, data: result });
});

// GET /api/v1/uploads/me — estado actual de mis documentos (uno por tipo, el más reciente)
const myUploads = wrap(async (req, res) => {
  const result = await listMyUploadsUC.execute(req.user.id);
  res.json({ success: true, data: result });
});

module.exports = { uploadAvatar, uploadDocument, myUploads };
