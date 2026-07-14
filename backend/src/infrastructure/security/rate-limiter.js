const rateLimit = require('express-rate-limit');

const message = (msg) => ({ success: false, message: msg });

// Límite general para toda la API
const general = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: message('Demasiadas peticiones, intenta de nuevo en 15 minutos'),
});

// Límite para rutas de autenticación (registro, login)
const auth = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: message('Demasiados intentos, intenta de nuevo en 15 minutos'),
});

// Límite estricto para recuperación/reset de contraseña
const strict = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hora
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: message('Demasiados intentos, intenta de nuevo en 1 hora'),
});

// Límite para uploads de archivos
const upload = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: message('Límite de subida de archivos alcanzado, intenta en 1 hora'),
});

module.exports = { general, auth, strict, upload };
