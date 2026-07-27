jest.mock('../../src/infrastructure/database/user.repository');
jest.mock('../../src/infrastructure/database/audit.repository');
jest.mock('../../src/infrastructure/security/jwt.service');
jest.mock('../../src/infrastructure/email/email.service');

const userRepo = require('../../src/infrastructure/database/user.repository');
const jwt = require('../../src/infrastructure/security/jwt.service');
const emailSvc = require('../../src/infrastructure/email/email.service');
const register = require('../../src/application/use-cases/auth/register');

const payload = {
  firstName: 'Ana',
  lastName: 'Torres',
  identificacion: '1712345678',
  email: 'ana@vamos.ec',
  phone: '0991234567',
  password: 'contrasena123',
  acceptTerms: true,
};

describe('register use case — consentimiento de términos', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    userRepo.findByEmail.mockResolvedValue(null);
    userRepo.findByPhone.mockResolvedValue(null);
    userRepo.findByIdentificacion.mockResolvedValue(null);
    userRepo.create.mockImplementation(async (data) => ({ id: 'user-1', ...data }));
    userRepo.createEmailVerification.mockResolvedValue(undefined);
    userRepo.createRefreshToken.mockResolvedValue(undefined);
    jwt.buildPayload.mockReturnValue({ id: 'user-1' });
    jwt.generateAccessToken.mockReturnValue('access-tok');
    jwt.generateRefreshToken.mockReturnValue('refresh-tok');
    emailSvc.sendVerificationEmail.mockResolvedValue(undefined);
  });

  it('guarda termsAcceptedAt con la fecha actual cuando acceptTerms es true', async () => {
    await register.execute(payload);

    expect(userRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({ termsAcceptedAt: expect.any(Date) }),
    );
  });

  it('nunca deja termsAcceptedAt en null si el validador ya garantizó el consentimiento', async () => {
    await register.execute(payload);
    const createdData = userRepo.create.mock.calls[0][0];
    expect(createdData.termsAcceptedAt).not.toBeNull();
  });
});
