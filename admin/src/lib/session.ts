import 'server-only';
import { cookies } from 'next/headers';

const ACCESS_COOKIE = 'vamos_admin_access';
const REFRESH_COOKIE = 'vamos_admin_refresh';

const COOKIE_OPTS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
};

export const setSessionCookies = async (accessToken: string, refreshToken: string) => {
  const store = await cookies();
  store.set(ACCESS_COOKIE, accessToken, { ...COOKIE_OPTS, maxAge: 60 * 15 });
  store.set(REFRESH_COOKIE, refreshToken, { ...COOKIE_OPTS, maxAge: 60 * 60 * 24 * 7 });
};

export const setAccessTokenCookie = async (accessToken: string) => {
  const store = await cookies();
  store.set(ACCESS_COOKIE, accessToken, { ...COOKIE_OPTS, maxAge: 60 * 15 });
};

export const getAccessToken = async () => {
  const store = await cookies();
  return store.get(ACCESS_COOKIE)?.value ?? null;
};

export const getRefreshToken = async () => {
  const store = await cookies();
  return store.get(REFRESH_COOKIE)?.value ?? null;
};

export const clearSessionCookies = async () => {
  const store = await cookies();
  store.delete(ACCESS_COOKIE);
  store.delete(REFRESH_COOKIE);
};
