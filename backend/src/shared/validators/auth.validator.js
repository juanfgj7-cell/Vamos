const { z } = require('zod');

const registerSchema = z
  .object({
    firstName:       z.string().min(2, 'El nombre debe tener al menos 2 caracteres').max(50),
    lastName:        z.string().min(2, 'El apellido debe tener al menos 2 caracteres').max(50),
    identificacion:  z.string().min(5, 'Número de identificación inválido').max(20),
    email:           z.string().email('Correo electrónico inválido'),
    phone:           z.string().min(9, 'Número de teléfono inválido').max(15),
    password:        z.string().min(8, 'La contraseña debe tener al menos 8 caracteres'),
    confirmPassword: z.string().min(1, 'La confirmación de contraseña es requerida'),
    // El registro llega como multipart/form-data (por el avatar opcional), así que los
    // booleanos viajan como el string "true"/"false", no como boolean nativo.
    acceptTerms: z
      .preprocess((v) => v === true || v === 'true', z.boolean())
      .refine((v) => v === true, { message: 'Debes aceptar los Términos de servicio y la Política de privacidad' }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  });

const loginSchema = z.object({
  email:    z.string().email('Correo inválido'),
  password: z.string().min(1, 'La contraseña es requerida'),
});

const resetPasswordSchema = z.object({
  token:    z.string().min(1, 'Token requerido'),
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres'),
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

module.exports = { registerSchema, loginSchema, resetPasswordSchema, validate };
