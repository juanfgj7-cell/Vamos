jest.mock('../src/api/uploads.api');
jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn(),
  requestMediaLibraryPermissionsAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}));

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { render, waitFor } from '@testing-library/react-native';
import { uploadsApi } from '../src/api/uploads.api';
import DocumentsScreen from '../src/screens/documents/DocumentsScreen';

// useFocusEffect requiere un NavigationContainer real como ancestro.
const renderWithNavigation = (ui: React.ReactElement) =>
  render(<NavigationContainer>{ui}</NavigationContainer>);

describe('DocumentsScreen', () => {
  beforeEach(() => jest.clearAllMocks());

  it('muestra los 4 tipos de documento requeridos', async () => {
    (uploadsApi.myUploads as jest.Mock).mockResolvedValue([]);

    const { findByText } = await renderWithNavigation(<DocumentsScreen />);

    expect(await findByText('Cédula de identidad')).toBeTruthy();
    expect(await findByText('Licencia de conducir')).toBeTruthy();
    expect(await findByText('Matrícula del vehículo')).toBeTruthy();
    expect(await findByText('Seguro del vehículo (SOAT)')).toBeTruthy();
  });

  it('muestra el estado de un documento ya subido', async () => {
    (uploadsApi.myUploads as jest.Mock).mockResolvedValue([
      { id: '1', type: 'DRIVER_LICENSE', status: 'APPROVED', url: '/x', userId: 'u1', createdAt: '2026-01-01' },
    ]);

    const { findByText } = await renderWithNavigation(<DocumentsScreen />);

    await waitFor(async () => expect(await findByText('Aprobado')).toBeTruthy());
  });
});
