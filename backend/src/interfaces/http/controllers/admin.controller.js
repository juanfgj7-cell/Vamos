const listUsersUC        = require('../../../application/use-cases/admin/list-users');
const updateUserStatusUC = require('../../../application/use-cases/admin/update-user-status');
const listUploadsUC      = require('../../../application/use-cases/admin/list-uploads');
const reviewUploadUC     = require('../../../application/use-cases/admin/review-upload');
const listTripsUC        = require('../../../application/use-cases/admin/list-trips');
const listBookingsUC     = require('../../../application/use-cases/admin/list-bookings');
const cancelTripUC       = require('../../../application/use-cases/admin/cancel-trip');
const getStatsUC         = require('../../../application/use-cases/admin/get-stats');

const wrap = (fn) => async (req, res, next) => {
  try { await fn(req, res, next); } catch (err) { next(err); }
};

const getMeta = (req) => ({
  ipAddress: req.ip || req.headers['x-forwarded-for']?.split(',')[0]?.trim(),
  userAgent: req.headers['user-agent'],
});

// GET /api/v1/admin/users
const listUsers = wrap(async (req, res) => {
  const result = await listUsersUC.execute(req.query);
  res.json({ success: true, ...result });
});

// PATCH /api/v1/admin/users/:id/status
const updateUserStatus = wrap(async (req, res) => {
  const result = await updateUserStatusUC.execute(
    { userId: req.params.id, status: req.body.status, adminId: req.user.id },
    getMeta(req),
  );
  res.json({ success: true, data: result });
});

// GET /api/v1/admin/uploads
const listUploads = wrap(async (req, res) => {
  const result = await listUploadsUC.execute(req.query);
  res.json({ success: true, ...result });
});

// PATCH /api/v1/admin/uploads/:id
const reviewUpload = wrap(async (req, res) => {
  const result = await reviewUploadUC.execute(
    { uploadId: req.params.id, status: req.body.status, adminId: req.user.id },
    getMeta(req),
  );
  res.json({ success: true, data: result });
});

// GET /api/v1/admin/trips
const listTrips = wrap(async (req, res) => {
  const result = await listTripsUC.execute(req.query);
  res.json({ success: true, ...result });
});

// GET /api/v1/admin/bookings
const listBookings = wrap(async (req, res) => {
  const result = await listBookingsUC.execute(req.query);
  res.json({ success: true, ...result });
});

// POST /api/v1/admin/trips/:id/cancel
const cancelTrip = wrap(async (req, res) => {
  const result = await cancelTripUC.execute(
    { tripId: req.params.id, adminId: req.user.id, motivo: req.body.motivo, descripcion: req.body.descripcion },
    getMeta(req),
  );
  res.json({ success: true, data: result });
});

// GET /api/v1/admin/stats
const getStats = wrap(async (req, res) => {
  const result = await getStatsUC.execute();
  res.json({ success: true, data: result });
});

module.exports = {
  listUsers, updateUserStatus, listUploads, reviewUpload,
  listTrips, listBookings, cancelTrip, getStats,
};
