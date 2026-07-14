'use server';

import { revalidatePath } from 'next/cache';
import { apiFetch } from './api';

export const updateUserStatus = async (userId: string, status: 'ACTIVE' | 'SUSPENDED' | 'BANNED') => {
  await apiFetch(`/admin/users/${userId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
  revalidatePath('/usuarios');
};

export const reviewUpload = async (uploadId: string, status: 'APPROVED' | 'REJECTED') => {
  await apiFetch(`/admin/uploads/${uploadId}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
  revalidatePath('/verificaciones');
};

export const cancelTrip = async (tripId: string, motivo: string) => {
  await apiFetch(`/admin/trips/${tripId}/cancel`, {
    method: 'POST',
    body: JSON.stringify({ motivo }),
  });
  revalidatePath('/viajes');
};
