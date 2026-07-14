const { z } = require('zod');

const createRatingSchema = z.object({
  bookingId:  z.string().uuid(),
  puntuacion: z.number().int().min(1, 'La puntuación mínima es 1').max(5, 'La puntuación máxima es 5'),
  comentario: z.string().max(500).optional(),
});

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const message = result.error.errors.map((e) => e.message).join(', ');
    return res.status(400).json({ success: false, message });
  }
  req.body = result.data;
  next();
};

module.exports = { createRatingSchema, validate };
