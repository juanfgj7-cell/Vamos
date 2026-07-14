import api from './client';
import { ApiEnvelope, AuthResponse, User } from '../types';

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  identificacion: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

const register = async (payload: RegisterPayload) => {
  const { data } = await api.post<ApiEnvelope<AuthResponse>>('/auth/register', payload);
  return data.data;
};

const login = async (email: string, password: string) => {
  const { data } = await api.post<ApiEnvelope<AuthResponse>>('/auth/login', { email, password });
  return data.data;
};

const logout = async (refreshToken: string) => {
  await api.post('/auth/logout', { refreshToken });
};

const me = async () => {
  const { data } = await api.get<ApiEnvelope<User>>('/auth/me');
  return data.data;
};

export const authApi = { register, login, logout, me };
