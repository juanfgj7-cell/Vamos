jest.mock('../src/context/AuthContext');

import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { useAuth } from '../src/context/AuthContext';
import RegisterScreen from '../src/screens/auth/RegisterScreen';

const navigation = { navigate: jest.fn() } as any;
const route = {} as any;

const fillRequiredFields = async (getByPlaceholderText: ReturnType<typeof import('@testing-library/react-native').render>['getByPlaceholderText']) => {
  await fireEvent.changeText(getByPlaceholderText('Nombres'), 'Ana');
  await fireEvent.changeText(getByPlaceholderText('Apellidos'), 'Torres');
  await fireEvent.changeText(getByPlaceholderText('Cédula'), '1712345678');
  await fireEvent.changeText(getByPlaceholderText('Correo electrónico'), 'ana@vamos.ec');
  await fireEvent.changeText(getByPlaceholderText('Teléfono'), '0991234567');
  await fireEvent.changeText(getByPlaceholderText('Contraseña'), 'contrasena123');
  await fireEvent.changeText(getByPlaceholderText('Confirmar contraseña'), 'contrasena123');
};

describe('RegisterScreen — consentimiento de términos', () => {
  beforeEach(() => jest.clearAllMocks());

  it('el botón Registrarme está deshabilitado hasta aceptar los términos', async () => {
    const register = jest.fn().mockResolvedValue(undefined);
    (useAuth as jest.Mock).mockReturnValue({ register });

    const { getByPlaceholderText, getByText } = await render(<RegisterScreen navigation={navigation} route={route} />);
    await fillRequiredFields(getByPlaceholderText);

    await fireEvent.press(getByText('Registrarme'));

    expect(register).not.toHaveBeenCalled();
  });

  it('llama a register() con acceptTerms: true después de marcar el checkbox', async () => {
    const register = jest.fn().mockResolvedValue(undefined);
    (useAuth as jest.Mock).mockReturnValue({ register });

    const { getByPlaceholderText, getByText } = await render(<RegisterScreen navigation={navigation} route={route} />);
    await fillRequiredFields(getByPlaceholderText);

    await fireEvent.press(getByText(/Acepto los/));
    await fireEvent.press(getByText('Registrarme'));

    await waitFor(() => expect(register).toHaveBeenCalledWith(expect.objectContaining({ acceptTerms: true })));
  });

  it('navega a la pantalla de Términos al presionar el link', async () => {
    (useAuth as jest.Mock).mockReturnValue({ register: jest.fn() });
    const { getByText } = await render(<RegisterScreen navigation={navigation} route={route} />);

    await fireEvent.press(getByText('Términos de servicio'));
    expect(navigation.navigate).toHaveBeenCalledWith('Terms');
  });
});
