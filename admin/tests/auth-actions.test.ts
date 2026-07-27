jest.mock('../src/lib/session');
jest.mock('next/navigation', () => ({ redirect: jest.fn() }));

import { redirect } from 'next/navigation';
import { setSessionCookies, clearSessionCookies, getRefreshToken, getAccessToken } from '../src/lib/session';
import { login, logout } from '../src/lib/auth-actions';

const formDataWith = (fields: Record<string, string>) => {
  const fd = new FormData();
  Object.entries(fields).forEach(([k, v]) => fd.set(k, v));
  return fd;
};

describe('login()', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  it('rechaza con error genérico si el backend responde con un error', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      json: async () => ({ message: 'Credenciales inválidas' }),
    });

    const result = await login({}, formDataWith({ email: 'a@vamos.ec', password: 'x' }));

    expect(result).toEqual({ error: 'Credenciales inválidas' });
    expect(setSessionCookies).not.toHaveBeenCalled();
  });

  it('rechaza cuentas que no son ADMIN aunque las credenciales sean válidas', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({
        data: { user: { role: 'USER' }, accessToken: 'a', refreshToken: 'r' },
      }),
    });

    const result = await login({}, formDataWith({ email: 'pasajero@vamos.ec', password: 'x' }));

    expect(result).toEqual({ error: 'Esta cuenta no tiene permisos de administrador' });
    expect(setSessionCookies).not.toHaveBeenCalled();
  });

  it('guarda la sesión y redirige a "/" cuando el login es de un ADMIN válido', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({
        data: { user: { role: 'ADMIN' }, accessToken: 'access-1', refreshToken: 'refresh-1' },
      }),
    });

    await login({}, formDataWith({ email: 'admin@vamos.ec', password: 'x' }));

    expect(setSessionCookies).toHaveBeenCalledWith('access-1', 'refresh-1');
    expect(redirect).toHaveBeenCalledWith('/');
  });
});

describe('logout()', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn().mockResolvedValue({ ok: true });
  });

  it('llama a /auth/logout con el refresh token, limpia cookies y redirige a /login', async () => {
    (getRefreshToken as jest.Mock).mockResolvedValue('refresh-1');
    (getAccessToken as jest.Mock).mockResolvedValue('access-1');

    await logout();

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/auth/logout'),
      expect.objectContaining({ method: 'POST' }),
    );
    expect(clearSessionCookies).toHaveBeenCalled();
    expect(redirect).toHaveBeenCalledWith('/login');
  });

  it('no llama al backend si no hay sesión, pero igual limpia cookies y redirige', async () => {
    (getRefreshToken as jest.Mock).mockResolvedValue(null);
    (getAccessToken as jest.Mock).mockResolvedValue(null);

    await logout();

    expect(global.fetch).not.toHaveBeenCalled();
    expect(clearSessionCookies).toHaveBeenCalled();
    expect(redirect).toHaveBeenCalledWith('/login');
  });
});
