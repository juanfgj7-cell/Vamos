const { z } = require('zod');

const stopSchema = z.object({
  ciudad:           z.string().min(2),
  direccion:        z.string().min(5),
  horaEstimada:     z.string().datetime({ offset: true }).optional(),
  precioDesdeOrigen: z.number().min(0).optional(),
});

const configSchema = z.object({
  equipajePermitido:    z.boolean().default(true),
  permiteMascotas:      z.boolean().default(false),
  permiteFumar:         z.boolean().default(false),
  aireAcondicionado:    z.boolean().default(false),
  musica:               z.boolean().default(true),
  espacioMaletas:       z.boolean().default(true),
  paradasPermitidas:    z.boolean().default(false),
  desvioMaximoKm:       z.number().min(0).default(0),
  comentariosConductor: z.string().max(500).optional(),
}).optional();

const publishTripSchema = z.object({
  vehicleId:           z.string().uuid('vehicleId inválido'),
  ciudadOrigen:        z.string().min(2),
  ciudadDestino:       z.string().min(2),
  puntoSalida:         z.string().min(5, 'Especifica el punto exacto de salida'),
  puntoLlegada:        z.string().min(5, 'Especifica el punto exacto de llegada'),
  fechaSalida:         z.string().datetime({ offset: true }),
  horaEstimadaLlegada: z.string().datetime({ offset: true }).optional(),
  asientosTotal:       z.number().int().min(1).max(20),
  precioPorAsiento:    z.number().min(0.50),
  moneda:              z.string().length(3).default('USD'),
  tipoViaje:           z.enum(['IDA', 'IDA_Y_VUELTA']).default('IDA'),
  paradas:             z.array(stopSchema).min(2, 'Debes definir al menos origen y destino'),
  config:              configSchema,
});

const cancelTripSchema = z.object({
  motivo:      z.string().min(5, 'El motivo es obligatorio'),
  descripcion: z.string().max(500).optional(),
});

const updateStatusSchema = z.object({
  estado: z.enum(['EN_CURSO', 'FINALIZADO', 'CANCELADO']),
});

const searchTripSchema = z.object({
  ciudadOrigen:  z.string().optional(),
  ciudadDestino: z.string().optional(),
  fecha:         z.string().optional(),
  minAsientos:   z.coerce.number().int().min(1).default(1),
  page:          z.coerce.number().int().min(1).default(1),
  limit:         z.coerce.number().int().min(1).max(50).default(20),
});

const validate = (schema) => (req, res, next) => {
  const source = req.method === 'GET' ? req.query : req.body;
  const result = schema.safeParse(source);
  if (!result.success) {
    const message = result.error.errors.map((e) => e.message).join(', ');
    return res.status(400).json({ success: false, message });
  }
  if (req.method === 'GET') {
    req.query = result.data;
  } else {
    req.body = result.data;
  }
  next();
};

module.exports = { publishTripSchema, cancelTripSchema, updateStatusSchema, searchTripSchema, validate };
