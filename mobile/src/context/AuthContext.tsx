import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { authApi, RegisterPayload } from '../api/auth.api';
import { setOnAuthFailure } from '../api/client';
import { tokenStorage } from '../api/tokenStorage';
import { connectSocket, disconnectSocket } from '../realtime/socket';
import { User } from '../types';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(async () => {
    disconnectSocket();
    await tokenStorage.clear();
    setUser(null);
  }, []);

  useEffect(() => {
    setOnAuthFailure(() => {
      setUser(null);
    });
  }, []);

  useEffect(() => {
    const restoreSession = async () => {
      const accessToken = await tokenStorage.getAccessToken();
      if (!accessToken) {
        setLoading(false);
        return;
      }
      try {
        const me = await authApi.me();
        setUser(me);
        await connectSocket();
      } catch {
        await clearSession();
      } finally {
        setLoading(false);
      }
    };
    restoreSession();
  }, [clearSession]);

  const login = async (email: string, password: string) => {
    const result = await authApi.login(email, password);
    await tokenStorage.save(result.accessToken, result.refreshToken);
    setUser(result.user);
    await connectSocket();
  };

  const register = async (payload: RegisterPayload) => {
    const result = await authApi.register(payload);
    await tokenStorage.save(result.accessToken, result.refreshToken);
    setUser(result.user);
    await connectSocket();
  };

  const logout = async () => {
    const refreshToken = await tokenStorage.getRefreshToken();
    try {
      if (refreshToken) await authApi.logout(refreshToken);
    } finally {
      await clearSession();
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
};
