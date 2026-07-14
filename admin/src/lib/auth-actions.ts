'use server';

import { redirect } from 'next/navigation';
import { setSessionCookies, clearSessionCookies, getRefreshToken, getAccessToken } from './session';

const BACKEND_URL = process.env.BACKEND_URL ?? 'http://localhost:3000/api/v1';

interface LoginResult {
  error?: string;
}

export const login = async (_prevState: LoginResult, formData: FormData): Promise<LoginResult> => {
  const email = String(formData.get('email') ?? '');
  const password = String(formData.get('password') ?? '');

  const res = await fetch(`${BACKEND_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
    cache: 'no-store',
  });
  const body = await res.json().catch(() => ({}));

  if (!res.ok) {
    return { error: body.message ?? 'No se pudo iniciar sesión' };
  }

  const { user, accessToken, refreshToken } = body.data;

  if (user.role !== 'ADMIN') {
    return { error: 'Esta cuenta no tiene permisos de administrador' };
  }

  await setSessionCookies(accessToken, refreshToken);
  redirect('/');
};

export const logout = async () => {
  const refreshToken = await getRefreshToken();
  const accessToken = await getAccessToken();
  if (refreshToken && accessToken) {
    await fetch(`${BACKEND_URL}/auth/logout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify({ refreshToken }),
    }).catch(() => {});
  }
  await clearSessionCookies();
  redirect('/login');
};
