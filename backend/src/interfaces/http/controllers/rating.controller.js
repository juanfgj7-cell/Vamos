const createRatingUC = require('../../../application/use-cases/ratings/create-rating');
const ratingRepo     = require('../../../infrastructure/database/rating.repository');

const wrap = (fn) => async (req, res, next) => {
  try { await fn(req, res, next); } catch (err) { next(err); }
};

// POST /api/v1/ratings
const create = wrap(async (req, res) => {
  const result = await createRatingUC.execute({ ...req.body, raterId: req.user.id });
  res.status(201).json({ success: true, data: result });
});

// GET /api/v1/ratings/booking/:bookingId
const getByBooking = wrap(async (req, res) => {
  const ratings = await ratingRepo.findByBooking(req.params.bookingId);
  res.json({ success: true, data: ratings });
});

// GET /api/v1/ratings/user/:userId — calificaciones recibidas (perfil público)
const getReceivedByUser = wrap(async (req, res) => {
  const [ratings, resumen] = await Promise.all([
    ratingRepo.findByRated(req.params.userId),
    ratingRepo.getAverageForUser(req.params.userId),
  ]);
  res.json({ success: true, data: { ratings, resumen } });
});

// GET /api/v1/ratings/me — calificaciones dadas por el usuario autenticado
const myRatingsGiven = wrap(async (req, res) => {
  const ratings = await ratingRepo.findByRater(req.user.id);
  res.json({ success: true, data: ratings });
});

module.exports = { create, getByBooking, getReceivedByUser, myRatingsGiven };
