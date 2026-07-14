import api from './client';
import { ApiEnvelope, Payment } from '../types';

const getByBooking = async (bookingId: string) => {
  const { data } = await api.get<ApiEnvelope<Payment>>(`/payments/booking/${bookingId}`);
  return data.data;
};

const myPayments = async () => {
  const { data } = await api.get<ApiEnvelope<Payment[]>>('/payments/me');
  return data.data;
};

const receivedPayments = async () => {
  const { data } = await api.get<ApiEnvelope<Payment[]>>('/payments/received');
  return data.data;
};

const confirm = async (paymentId: string) => {
  const { data } = await api.post<ApiEnvelope<Payment>>(`/payments/${paymentId}/confirm`);
  return data.data;
};

const reject = async (paymentId: string) => {
  const { data } = await api.post<ApiEnvelope<Payment>>(`/payments/${paymentId}/reject`);
  return data.data;
};

export const paymentsApi = { getByBooking, myPayments, receivedPayments, confirm, reject };
