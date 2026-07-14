const multer = require('multer');
const path   = require('path');
const crypto = require('crypto');

const IMAGE_TYPES    = ['image/jpeg', 'image/png', 'image/webp'];
const DOCUMENT_TYPES = [...IMAGE_TYPES, 'application/pdf'];

const makeStorage = (subfolder) =>
  multer.diskStorage({
    destination: (req, file, cb) => cb(null, `uploads/${subfolder}/`),
    filename:    (req, file, cb) => {
      const ext  = path.extname(file.originalname).toLowerCase();
      const name = crypto.randomBytes(16).toString('hex');
      cb(null, `${name}${ext}`);
    },
  });

const makeFilter = (allowed) => (req, file, cb) => {
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Tipo de archivo no permitido. Formatos aceptados: ${allowed.join(', ')}`), false);
  }
};

// Para foto de perfil: solo imágenes, máx 5 MB
const avatarUploader = multer({
  storage:    makeStorage('avatars'),
  fileFilter: makeFilter(IMAGE_TYPES),
  limits:     { fileSize: 5 * 1024 * 1024 },
});

// Para documentos de conductor: imágenes o PDF, máx 10 MB
const documentUploader = multer({
  storage:    makeStorage('documents'),
  fileFilter: makeFilter(DOCUMENT_TYPES),
  limits:     { fileSize: 10 * 1024 * 1024 },
});

// Para foto del vehículo: solo imágenes, máx 5 MB
const vehicleUploader = multer({
  storage:    makeStorage('vehicles'),
  fileFilter: makeFilter(IMAGE_TYPES),
  limits:     { fileSize: 5 * 1024 * 1024 },
});

module.exports = { avatarUploader, documentUploader, vehicleUploader };
