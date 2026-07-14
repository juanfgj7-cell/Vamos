import api from './client';
import { ApiEnvelope, Rating, RatingSummary } from '../types';

const create = async (bookingId: string, puntuacion: number, comentario?: string) => {
  const { data } = await api.post<ApiEnvelope<Rating>>('/ratings', { bookingId, puntuacion, comentario });
  return data.data;
};

const getByBooking = async (bookingId: string) => {
  const { data } = await api.get<ApiEnvelope<Rating[]>>(`/ratings/booking/${bookingId}`);
  return data.data;
};

const getForUser = async (userId: string) => {
  const { data } = await api.get<ApiEnvelope<RatingSummary>>(`/ratings/user/${userId}`);
  return data.data;
};

export const ratingsApi = { create, getByBooking, getForUser };
