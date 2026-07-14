const express      = require('express');
const cors         = require('cors');
const helmet       = require('helmet');
const morgan       = require('morgan');
const path         = require('path');
const hpp          = require('hpp');
const swaggerUi    = require('swagger-ui-express');
const swaggerSpec  = require('./docs/swagger');
const sanitize     = require('./infrastructure/security/sanitize.middleware');
const limiter      = require('./infrastructure/security/rate-limiter');
const authRoutes    = require('./interfaces/http/routes/auth.routes');
const uploadRoutes  = require('./interfaces/http/routes/upload.routes');
const tripRoutes    = require('./interfaces/http/routes/trip.routes');
const bookingRoutes = require('./interfaces/http/routes/booking.routes');
const mapsRoutes    = require('./interfaces/http/routes/maps.routes');
const vehicleRoutes = require('./interfaces/http/routes/vehicle.routes');
const paymentRoutes = require('./interfaces/http/routes/payment.routes');
const ratingRoutes  = require('./interfaces/http/routes/rating.routes');
const messageRoutes = require('./interfaces/http/routes/message.routes');
const adminRoutes   = require('./interfaces/http/routes/admin.routes');

const app = express();

// ── Seguridad — Headers HTTP ──────────────────
// Para una API pura no servimos HTML, desactivamos CSP que bloquearía swagger-ui
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));

// ── CORS ──────────────────────────────────────
app.use(cors({
  origin:         process.env.CORS_ORIGINS?.split(',') || '*',
  methods:        ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials:    true,
}));

// ── Rate limit global ─────────────────────────
app.use(limiter.general);

// ── Parsers ───────────────────────────────────
app.use(express.json({ limit: '10kb' }));    // limita payloads JSON grandes
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// ── Protección HPP (parámetros duplicados) ────
app.use(hpp());

// ── Sanitización de entradas (XSS) ───────────
app.use(sanitize);

// ── Logging ───────────────────────────────────
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ── Archivos estáticos ────────────────────────
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// ── Documentación Swagger ─────────────────────
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customSiteTitle: 'VAMOS API Docs',
  swaggerOptions: { persistAuthorization: true },
}));
app.get('/api/docs.json', (_, res) => res.json(swaggerSpec));

// ── Rutas ─────────────────────────────────────
app.get('/health', (_, res) => res.json({
  status:  'ok',
  app:     'VAMOS API',
  version: '1.0.0',
  env:     process.env.NODE_ENV,
}));

app.use('/api/v1/auth',     authRoutes);
app.use('/api/v1/uploads',  uploadRoutes);
app.use('/api/v1/trips',    tripRoutes);
app.use('/api/v1/bookings', bookingRoutes);
app.use('/api/v1/maps',     mapsRoutes);
app.use('/api/v1/vehicles', vehicleRoutes);
app.use('/api/v1/payments', paymentRoutes);
app.use('/api/v1/ratings',  ratingRoutes);
app.use('/api/v1/messages', messageRoutes);
app.use('/api/v1/admin',    adminRoutes);

// ── 404 ───────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
});

// ── Error handler global ──────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  // Errores de multer (archivo inválido, tamaño excedido)
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ success: false, message: 'El archivo supera el tamaño máximo permitido' });
  }
  if (err.message?.includes('Tipo de archivo')) {
    return res.status(400).json({ success: false, message: err.message });
  }

  const status  = err.isOperational ? err.statusCode : 500;
  const message = err.isOperational ? err.message    : 'Error interno del servidor';

  if (!err.isOperational) {
    console.error('[ERROR]', err);
  }

  res.status(status).json({ success: false, message });
});

module.exports = app;
