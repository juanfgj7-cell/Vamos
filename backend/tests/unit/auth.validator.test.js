const { registerSchema } = require('../../src/shared/validators/auth.validator');

const validBase = {
  firstName: 'Ana',
  lastName: 'Torres',
  identificacion: '1712345678',
  email: 'ana@vamos.ec',
  phone: '0991234567',
  password: 'contrasena123',
  confirmPassword: 'contrasena123',
};

describe('registerSchema — acceptTerms', () => {
  it('rechaza el registro si acceptTerms no viene', () => {
    const result = registerSchema.safeParse(validBase);
    expect(result.success).toBe(false);
  });

  it('rechaza el registro si acceptTerms es el string "false" (llega como multipart/form-data)', () => {
    const result = registerSchema.safeParse({ ...validBase, acceptTerms: 'false' });
    expect(result.success).toBe(false);
  });

  it('acepta acceptTerms como boolean true', () => {
    const result = registerSchema.safeParse({ ...validBase, acceptTerms: true });
    expect(result.success).toBe(true);
  });

  it('acepta acceptTerms como el string "true" (forma en la que realmente llega desde multipart/form-data)', () => {
    const result = registerSchema.safeParse({ ...validBase, acceptTerms: 'true' });
    expect(result.success).toBe(true);
    expect(result.data.acceptTerms).toBe(true);
  });
});

describe('registerSchema — contraseñas', () => {
  it('rechaza si password y confirmPassword no coinciden', () => {
    const result = registerSchema.safeParse({ ...validBase, acceptTerms: true, confirmPassword: 'otra-clave' });
    expect(result.success).toBe(false);
  });
});
