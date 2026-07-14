'use strict';

const { z } = require('zod');

const CURRENT_YEAR = new Date().getFullYear();

const TIPOS_VALIDOS = ['SEDAN', 'SUV', 'PICKUP', 'HATCHBACK', 'VAN', 'MINIBUS', 'OTRO'];

const registerVehicleSchema = z.object({
  marca:              z.string().min(2, 'Marca requerida').max(50),
  modelo:             z.string().min(1, 'Modelo requerido').max(50),
  anio:               z.coerce.number().int()
                        .min(1990, 'Año mínimo: 1990')
                        .max(CURRENT_YEAR + 1, `Año máximo: ${CURRENT_YEAR + 1}`),
  color:              z.string().min(2, 'Color requerido').max(30),
  placa:              z.string()
                        .min(5, 'Placa inválida')
                        .max(10, 'Placa inválida')
                        .regex(/^[A-Za-z0-9-]+$/, 'La placa solo puede contener letras, números y guiones')
                        .transform((v) => v.toUpperCase()),
  tipo:               z.enum(TIPOS_VALIDOS).default('SEDAN'),
  capacidadPasajeros: z.coerce.number().int()
                        .min(1, 'Mínimo 1 pasajero')
                        .max(20, 'Máximo 20 pasajeros'),
});

const updateVehicleSchema = z.object({
  marca:              z.string().min(2).max(50).optional(),
  modelo:             z.string().min(1).max(50).optional(),
  anio:               z.coerce.number().int()
                        .min(1990)
                        .max(CURRENT_YEAR + 1)
                        .optional(),
  color:              z.string().min(2).max(30).optional(),
  placa:              z.string()
                        .min(5).max(10)
                        .regex(/^[A-Za-z0-9-]+$/)
                        .transform((v) => v.toUpperCase())
                        .optional(),
  tipo:               z.enum(TIPOS_VALIDOS).optional(),
  capacidadPasajeros: z.coerce.number().int().min(1).max(20).optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: 'Debes enviar al menos un campo para actualizar' },
);

const validate = (schema) => (req, res, next) => {
  // Combina body + campos coercionados de multer (llegan como strings en multipart)
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const message = result.error.errors.map((e) => e.message).join(', ');
    return res.status(400).json({ success: false, message });
  }
  req.body = result.data;
  next();
};

module.exports = { registerVehicleSchema, updateVehicleSchema, validate };
