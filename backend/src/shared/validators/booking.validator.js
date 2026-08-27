const { z } = require('zod');

const createBookingSchema = z.object({
  tripId:          z.string().uuid(),
  asientos:        z.number().int().min(1).max(8).default(1),
  paradaOrigenId:  z.string().uuid().optional(),
  paradaDestinoId: z.string().uuid().optional(),
});

const cancelBookingSchema = z.object({
  motivo:      z.string().min(5, 'El motivo es obligatorio'),
  descripcion: z.string().max(500).optional(),
});

const rejectBookingSchema = z.object({
  motivo: z.string().min(5).optional(),
});

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const message = result.error.issues.map((e) => e.message).join(', ');
    return res.status(400).json({ success: false, message });
  }
  req.body = result.data;
  next();
};

module.exports = { createBookingSchema, cancelBookingSchema, rejectBookingSchema, validate };
