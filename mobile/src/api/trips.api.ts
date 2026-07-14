import api from './client';
import { ApiEnvelope, PassengerGroups, Trip, TripListResponse } from '../types';

export interface TripStopInput {
  ciudad: string;
  direccion: string;
}

export interface PublishTripPayload {
  vehicleId: string;
  ciudadOrigen: string;
  ciudadDestino: string;
  puntoSalida: string;
  puntoLlegada: string;
  fechaSalida: string; // ISO datetime
  asientosTotal: number;
  precioPorAsiento: number;
  paradas: TripStopInput[];
}

export interface SearchTripsParams {
  ciudadOrigen?: string;
  ciudadDestino?: string;
  fecha?: string;
  minAsientos?: number;
  page?: number;
}

const publish = async (payload: PublishTripPayload) => {
  const { data } = await api.post<ApiEnvelope<Trip>>('/trips', payload);
  return data.data;
};

const search = async (params: SearchTripsParams) => {
  const { data } = await api.get<TripListResponse>('/trips', { params });
  return data;
};

const getById = async (id: string) => {
  const { data } = await api.get<ApiEnvelope<Trip>>(`/trips/${id}`);
  return data.data;
};

const myTrips = async () => {
  const { data } = await api.get<ApiEnvelope<Trip[]>>('/trips/me');
  return data.data;
};

const updateStatus = async (id: string, estado: 'EN_CURSO' | 'FINALIZADO' | 'CANCELADO') => {
  const { data } = await api.patch<ApiEnvelope<Trip>>(`/trips/${id}/status`, { estado });
  return data.data;
};

const cancel = async (id: string, motivo: string, descripcion?: string) => {
  const { data } = await api.post<ApiEnvelope<{ message: string }>>(`/trips/${id}/cancel`, { motivo, descripcion });
  return data.data;
};

const getPassengers = async (id: string) => {
  const { data } = await api.get<ApiEnvelope<PassengerGroups>>(`/trips/${id}/passengers`);
  return data.data;
};

export const tripsApi = { publish, search, getById, myTrips, updateStatus, cancel, getPassengers };
