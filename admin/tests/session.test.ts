const mockStore = { get: jest.fn(), set: jest.fn(), delete: jest.fn() };

jest.mock('next/headers', () => ({
  cookies: jest.fn(() => Promise.resolve(mockStore)),
}));

import {
  setSessionCookies,
  setAccessTokenCookie,
  getAccessToken,
  getRefreshToken,
  clearSessionCookies,
} from '../src/lib/session';

describe('session cookies', () => {
  beforeEach(() => jest.clearAllMocks());

  it('setSessionCookies guarda access (15min) y refresh (7 días) con httpOnly', async () => {
    await setSessionCookies('access-tok', 'refresh-tok');

    expect(mockStore.set).toHaveBeenCalledWith(
      'vamos_admin_access',
      'access-tok',
      expect.objectContaining({ httpOnly: true, maxAge: 60 * 15 }),
    );
    expect(mockStore.set).toHaveBeenCalledWith(
      'vamos_admin_refresh',
      'refresh-tok',
      expect.objectContaining({ httpOnly: true, maxAge: 60 * 60 * 24 * 7 }),
    );
  });

  it('setAccessTokenCookie solo actualiza la cookie de access token', async () => {
    await setAccessTokenCookie('nuevo-token');
    expect(mockStore.set).toHaveBeenCalledTimes(1);
    expect(mockStore.set).toHaveBeenCalledWith('vamos_admin_access', 'nuevo-token', expect.any(Object));
  });

  it('getAccessToken devuelve null si no hay cookie', async () => {
    mockStore.get.mockReturnValue(undefined);
    await expect(getAccessToken()).resolves.toBeNull();
  });

  it('getRefreshToken devuelve el valor de la cookie cuando existe', async () => {
    mockStore.get.mockReturnValue({ value: 'refresh-abc' });
    await expect(getRefreshToken()).resolves.toBe('refresh-abc');
  });

  it('clearSessionCookies borra ambas cookies', async () => {
    await clearSessionCookies();
    expect(mockStore.delete).toHaveBeenCalledWith('vamos_admin_access');
    expect(mockStore.delete).toHaveBeenCalledWith('vamos_admin_refresh');
  });
});
