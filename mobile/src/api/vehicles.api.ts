import api from './client';
import { ApiEnvelope, Vehicle, VehicleTipo } from '../types';

export interface RegisterVehiclePayload {
  marca: string;
  modelo: string;
  anio: number;
  color: string;
  placa: string;
  tipo: VehicleTipo;
  capacidadPasajeros: number;
}

const register = async (payload: RegisterVehiclePayload) => {
  const { data } = await api.post<ApiEnvelope<Vehicle>>('/vehicles', payload);
  return data.data;
};

// Devuelve null si el usuario aún no tiene vehículo registrado (404 esperado, no un error)
const getOwn = async (): Promise<Vehicle | null> => {
  try {
    const { data } = await api.get<ApiEnvelope<Vehicle>>('/vehicles/me');
    return data.data;
  } catch (err: any) {
    if (err?.response?.status === 404) return null;
    throw err;
  }
};

export const vehiclesApi = { register, getOwn };
