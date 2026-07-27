jest.mock('expo-secure-store', () => ({
  setItemAsync: jest.fn(),
  getItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

import * as SecureStore from 'expo-secure-store';
import { tokenStorage } from '../src/api/tokenStorage';

describe('tokenStorage', () => {
  beforeEach(() => jest.clearAllMocks());

  it('save() guarda access y refresh token bajo sus propias claves', async () => {
    await tokenStorage.save('access-123', 'refresh-456');
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith('vamos_access_token', 'access-123');
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith('vamos_refresh_token', 'refresh-456');
  });

  it('getAccessToken() lee la clave de access token', async () => {
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValue('stored-token');
    await expect(tokenStorage.getAccessToken()).resolves.toBe('stored-token');
    expect(SecureStore.getItemAsync).toHaveBeenCalledWith('vamos_access_token');
  });

  it('clear() borra ambas claves', async () => {
    await tokenStorage.clear();
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('vamos_access_token');
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('vamos_refresh_token');
  });
});
