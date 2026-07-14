'use strict';

const registerVehicleUC = require('../../../application/use-cases/vehicles/register-vehicle');
const updateVehicleUC   = require('../../../application/use-cases/vehicles/update-vehicle');
const getVehicleUC      = require('../../../application/use-cases/vehicles/get-vehicle');
const deleteVehicleUC   = require('../../../application/use-cases/vehicles/delete-vehicle');

const wrap = (fn) => async (req, res, next) => {
  try { await fn(req, res, next); } catch (err) { next(err); }
};

const getMeta = (req) => ({
  ipAddress: req.ip || req.headers['x-forwarded-for']?.split(',')[0]?.trim(),
  userAgent: req.headers['user-agent'],
});

// POST /api/v1/vehicles
const register = wrap(async (req, res) => {
  // La foto viene del middleware multer como req.file
  const foto = req.file ? `/uploads/vehicles/${req.file.filename}` : undefined;

  const vehicle = await registerVehicleUC.execute(
    { ...req.body, userId: req.user.id, foto },
    getMeta(req),
  );
  res.status(201).json({ success: true, data: vehicle });
});

// GET /api/v1/vehicles/me
const getOwn = wrap(async (req, res) => {
  const vehicle = await getVehicleUC.getOwn(req.user.id);
  res.json({ success: true, data: vehicle });
});

// GET /api/v1/vehicles/:id
const getById = wrap(async (req, res) => {
  const vehicle = await getVehicleUC.getById(req.params.id);
  res.json({ success: true, data: vehicle });
});

// PUT /api/v1/vehicles/me
const update = wrap(async (req, res) => {
  const foto = req.file ? `/uploads/vehicles/${req.file.filename}` : undefined;
  const cambios = { ...req.body };
  if (foto) cambios.foto = foto;

  const vehicle = await updateVehicleUC.execute(req.user.id, cambios);
  res.json({ success: true, data: vehicle });
});

// DELETE /api/v1/vehicles/me
const remove = wrap(async (req, res) => {
  const resultado = await deleteVehicleUC.execute(req.user.id);
  res.json({ success: true, ...resultado });
});

module.exports = { register, getOwn, getById, update, remove };
