'use client';

import { useActionState } from 'react';
import { login } from '@/lib/auth-actions';

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(login, {});

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <form action={formAction} className="w-full max-w-sm bg-white p-8 rounded-lg shadow">
        <h1 className="text-2xl font-bold text-blue-600 text-center">VAMOS</h1>
        <p className="text-sm text-gray-500 text-center mb-6">Panel de administración</p>

        <label className="block text-sm font-medium text-gray-700 mb-1">Correo</label>
        <input
          name="email"
          type="email"
          required
          className="w-full border border-gray-300 rounded-md px-3 py-2 mb-4 text-sm"
        />

        <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña</label>
        <input
          name="password"
          type="password"
          required
          className="w-full border border-gray-300 rounded-md px-3 py-2 mb-4 text-sm"
        />

        {state.error && <p className="text-red-600 text-sm mb-4">{state.error}</p>}

        <button
          type="submit"
          disabled={pending}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-2 rounded-md text-sm"
        >
          {pending ? 'Ingresando...' : 'Ingresar'}
        </button>
      </form>
    </div>
  );
}
