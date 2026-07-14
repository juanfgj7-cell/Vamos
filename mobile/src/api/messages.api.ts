import api from './client';
import { ApiEnvelope, Message } from '../types';

const getByBooking = async (bookingId: string) => {
  const { data } = await api.get<ApiEnvelope<Message[]>>(`/messages/booking/${bookingId}`);
  return data.data;
};

export const messagesApi = { getByBooking };
