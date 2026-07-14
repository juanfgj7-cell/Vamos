import * as SecureStore from 'expo-secure-store';

const ACCESS_KEY = 'vamos_access_token';
const REFRESH_KEY = 'vamos_refresh_token';

export const tokenStorage = {
  async save(accessToken: string, refreshToken: string) {
    await SecureStore.setItemAsync(ACCESS_KEY, accessToken);
    await SecureStore.setItemAsync(REFRESH_KEY, refreshToken);
  },
  async getAccessToken() {
    return SecureStore.getItemAsync(ACCESS_KEY);
  },
  async getRefreshToken() {
    return SecureStore.getItemAsync(REFRESH_KEY);
  },
  async setAccessToken(accessToken: string) {
    await SecureStore.setItemAsync(ACCESS_KEY, accessToken);
  },
  async clear() {
    await SecureStore.deleteItemAsync(ACCESS_KEY);
    await SecureStore.deleteItemAsync(REFRESH_KEY);
  },
};
