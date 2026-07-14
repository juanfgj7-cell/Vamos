const AppError = require('../../../shared/errors/app-error');

// Uso: authorize('ADMIN') o authorize('ADMIN', 'CONDUCTOR')
const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new AppError('No tienes permiso para realizar esta acción', 403));
  }
  next();
};

module.exports = { authorize };
