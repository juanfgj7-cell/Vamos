import 'server-only';
import { redirect } from 'next/navigation';
import { getAccessToken, clearSessionCookies } from './session';

const BACKEND_URL = process.env.BACKEND_URL ?? 'http://localhost:3000/api/v1';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  message?: string;
}

// Fetch autenticado hacia el backend. La sesión del admin dura lo mismo que el
// access token (15 min); si expira, se cierra la sesión y se redirige a /login
// en vez de implementar un refresco silencioso (los Server Components no pueden
// escribir cookies durante el render, solo Server Actions/Route Handlers).
export const apiFetch = async <T>(path: string, options: RequestInit = {}): Promise<T> => {
  const token = await getAccessToken();
  if (!token) redirect('/login');

  const res = await fetch(`${BACKEND_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
    cache: 'no-store',
  });

  if (res.status === 401) {
    await clearSessionCookies();
    redirect('/login');
  }

  const body = (await res.json().catch(() => ({}))) as ApiEnvelope<T> & Record<string, unknown>;

  if (!res.ok) {
    throw new ApiError(body.message ?? `Error ${res.status}`, res.status);
  }

  return body as T;
};
