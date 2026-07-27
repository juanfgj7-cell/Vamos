jest.mock('../src/context/AuthContext');

import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { useAuth } from '../src/context/AuthContext';
import LoginScreen from '../src/screens/auth/LoginScreen';

const navigation = { navigate: jest.fn() } as any;
const route = {} as any;

describe('LoginScreen', () => {
  beforeEach(() => jest.clearAllMocks());

  it('llama a login() con el correo y la contraseña ingresados', async () => {
    const login = jest.fn().mockResolvedValue(undefined);
    (useAuth as jest.Mock).mockReturnValue({ login });

    const { getByPlaceholderText, getByText } = await render(<LoginScreen navigation={navigation} route={route} />);

    await fireEvent.changeText(getByPlaceholderText('Correo electrónico'), 'ana@vamos.ec');
    await fireEvent.changeText(getByPlaceholderText('Contraseña'), 'secreta123');
    await fireEvent.press(getByText('Ingresar'));

    await waitFor(() => expect(login).toHaveBeenCalledWith('ana@vamos.ec', 'secreta123'));
  });

  it('muestra el mensaje de error del backend si login() falla', async () => {
    const login = jest.fn().mockRejectedValue({ response: { data: { message: 'Credenciales inválidas' } } });
    (useAuth as jest.Mock).mockReturnValue({ login });

    const { getByPlaceholderText, getByText, findByText } = await render(<LoginScreen navigation={navigation} route={route} />);

    await fireEvent.changeText(getByPlaceholderText('Correo electrónico'), 'ana@vamos.ec');
    await fireEvent.changeText(getByPlaceholderText('Contraseña'), 'mala-clave');
    await fireEvent.press(getByText('Ingresar'));

    expect(await findByText('Credenciales inválidas')).toBeTruthy();
  });

  it('navega a Register al presionar el link', async () => {
    (useAuth as jest.Mock).mockReturnValue({ login: jest.fn() });
    const { getByText } = await render(<LoginScreen navigation={navigation} route={route} />);

    await fireEvent.press(getByText('¿No tienes cuenta? Regístrate'));
    expect(navigation.navigate).toHaveBeenCalledWith('Register');
  });
});
