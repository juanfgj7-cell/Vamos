const publishTripUC    = require('../../../application/use-cases/trips/publish-trip');
const cancelTripUC     = require('../../../application/use-cases/trips/cancel-trip');
const updateStatusUC   = require('../../../application/use-cases/trips/update-trip-status');
const getTripUC        = require('../../../application/use-cases/trips/get-trip');
const listTripsUC      = require('../../../application/use-cases/trips/list-trips');
const getPassengersUC  = require('../../../application/use-cases/trips/get-passengers');
const tripRepo         = require('../../../infrastructure/database/trip.repository');

const wrap = (fn) => async (req, res, next) => {
  try { await fn(req, res, next); } catch (err) { next(err); }
};

const getMeta = (req) => ({
  ipAddress: req.ip || req.headers['x-forwarded-for']?.split(',')[0]?.trim(),
  userAgent: req.headers['user-agent'],
});

// POST /api/v1/trips
const publish = wrap(async (req, res) => {
  const result = await publishTripUC.execute(
    { ...req.body, driverId: req.user.id },
    getMeta(req),
  );
  res.status(201).json({ success: true, data: result });
});

// GET /api/v1/trips
const list = wrap(async (req, res) => {
  const result = await listTripsUC.execute(req.query);
  res.json({ success: true, ...result });
});

// GET /api/v1/trips/me  — viajes publicados por el usuario autenticado
const myTrips = wrap(async (req, res) => {
  const trips = await tripRepo.findByDriver(req.user.id);
  res.json({ success: true, data: trips });
});

// GET /api/v1/trips/:id
const getOne = wrap(async (req, res) => {
  const result = await getTripUC.execute(req.params.id);
  res.json({ success: true, data: result });
});

// PATCH /api/v1/trips/:id/status
const updateStatus = wrap(async (req, res) => {
  const result = await updateStatusUC.execute({
    tripId:      req.params.id,
    userId:      req.user.id,
    nuevoEstado: req.body.estado,
  });
  res.json({ success: true, data: result });
});

// POST /api/v1/trips/:id/cancel
const cancel = wrap(async (req, res) => {
  const result = await cancelTripUC.execute({
    tripId:      req.params.id,
    userId:      req.user.id,
    motivo:      req.body.motivo,
    descripcion: req.body.descripcion,
  }, getMeta(req));
  res.json({ success: true, data: result });
});

// GET /api/v1/trips/:id/passengers
const passengers = wrap(async (req, res) => {
  const result = await getPassengersUC.execute(req.params.id, req.user.id);
  res.json({ success: true, data: result });
});

// GET /api/v1/trips/:id/history
const history = wrap(async (req, res) => {
  const records = await tripRepo.findHistory(req.params.id);
  res.json({ success: true, data: records });
});

module.exports = { publish, list, myTrips, getOne, updateStatus, cancel, passengers, history };
