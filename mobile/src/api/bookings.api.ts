import api from './client';
import { ApiEnvelope, Booking } from '../types';

const create = async (tripId: string, asientos: number) => {
  const { data } = await api.post<ApiEnvelope<Booking>>('/bookings', { tripId, asientos });
  return data.data;
};

const myBookings = async () => {
  const { data } = await api.get<ApiEnvelope<Booking[]>>('/bookings/me');
  return data.data;
};

const accept = async (id: string) => {
  const { data } = await api.post<ApiEnvelope<Booking>>(`/bookings/${id}/accept`);
  return data.data;
};

const reject = async (id: string, motivo?: string) => {
  const { data } = await api.post<ApiEnvelope<Booking>>(`/bookings/${id}/reject`, { motivo });
  return data.data;
};

const cancel = async (id: string, motivo: string, descripcion?: string) => {
  const { data } = await api.post<ApiEnvelope<Booking>>(`/bookings/${id}/cancel`, { motivo, descripcion });
  return data.data;
};

export const bookingsApi = { create, myBookings, accept, reject, cancel };
