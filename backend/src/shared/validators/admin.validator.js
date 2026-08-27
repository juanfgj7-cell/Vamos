const { z } = require('zod');

const listUsersSchema = z.object({
  search: z.string().optional(),
  status: z.enum(['PENDING_EMAIL', 'PENDING_PHONE', 'ACTIVE', 'SUSPENDED', 'BANNED', 'DELETED']).optional(),
  page:   z.coerce.number().int().min(1).default(1),
  limit:  z.coerce.number().int().min(1).max(100).default(20),
});

const updateUserStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'SUSPENDED', 'BANNED'], { errorMap: () => ({ message: 'Estado inválido. Usa ACTIVE, SUSPENDED o BANNED' }) }),
});

const listUploadsSchema = z.object({
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED']).default('PENDING'),
  page:   z.coerce.number().int().min(1).default(1),
  limit:  z.coerce.number().int().min(1).max(100).default(20),
});

const reviewUploadSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED'], { errorMap: () => ({ message: 'Estado inválido. Usa APPROVED o REJECTED' }) }),
});

const listTripsSchema = z.object({
  estado: z.enum(['PUBLICADO', 'COMPLETO', 'EN_CURSO', 'FINALIZADO', 'CANCELADO']).optional(),
  page:   z.coerce.number().int().min(1).default(1),
  limit:  z.coerce.number().int().min(1).max(100).default(20),
});

const listBookingsSchema = z.object({
  estado: z.enum(['PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED', 'COMPLETED']).optional(),
  page:   z.coerce.number().int().min(1).default(1),
  limit:  z.coerce.number().int().min(1).max(100).default(20),
});

const cancelTripSchema = z.object({
  motivo:      z.string().min(5, 'El motivo es obligatorio'),
  descripcion: z.string().max(500).optional(),
});

const validateQuery = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.query);
  if (!result.success) {
    const message = result.error.issues.map((e) => e.message).join(', ');
    return res.status(400).json({ success: false, message });
  }
  req.query = result.data;
  next();
};

const validateBody = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const message = result.error.issues.map((e) => e.message).join(', ');
    return res.status(400).json({ success: false, message });
  }
  req.body = result.data;
  next();
};

module.exports = {
  listUsersSchema, updateUserStatusSchema, listUploadsSchema, reviewUploadSchema,
  listTripsSchema, listBookingsSchema, cancelTripSchema,
  validateQuery, validateBody,
};
