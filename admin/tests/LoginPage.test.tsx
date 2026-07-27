jest.mock('../src/lib/auth-actions', () => ({ login: jest.fn() }));

import React from 'react';
import { render, screen } from '@testing-library/react';
import LoginPage from '../src/app/login/page';

describe('LoginPage', () => {
  it('renderiza el formulario de login con campos de correo y contraseña', () => {
    render(<LoginPage />);

    expect(screen.getByText('VAMOS')).toBeInTheDocument();
    expect(screen.getByText('Correo')).toBeInTheDocument();
    expect(screen.getByText('Contraseña')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ingresar' })).toBeInTheDocument();
  });

  it('no muestra ningún error antes de enviar el formulario', () => {
    render(<LoginPage />);
    expect(screen.queryByText(/no se pudo/i)).not.toBeInTheDocument();
  });
});
