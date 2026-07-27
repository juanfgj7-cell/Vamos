import api from './client';
import { ApiEnvelope } from '../types';

export type UploadType = 'AVATAR' | 'ID_DOCUMENT' | 'DRIVER_LICENSE' | 'VEHICLE_REGISTRATION' | 'VEHICLE_INSURANCE';
export type UploadStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface Upload {
  id: string;
  userId: string;
  type: UploadType;
  url: string;
  status: UploadStatus;
  createdAt: string;
}

const mimeFromUri = (uri: string) => {
  const ext = uri.split('.').pop()?.toLowerCase();
  if (ext === 'pdf') return 'application/pdf';
  if (ext === 'png') return 'image/png';
  return 'image/jpeg';
};

const myUploads = async () => {
  const { data } = await api.get<ApiEnvelope<Upload[]>>('/uploads/me');
  return data.data;
};

const uploadDocument = async (type: Exclude<UploadType, 'AVATAR'>, fileUri: string) => {
  const form = new FormData();
  const filename = fileUri.split('/').pop() ?? 'document.jpg';
  // React Native's fetch/XHR acepta este shape de objeto para archivos locales (no es un Blob real).
  form.append('document', { uri: fileUri, name: filename, type: mimeFromUri(fileUri) } as unknown as Blob);

  const { data } = await api.post<ApiEnvelope<Upload>>(`/uploads/document/${type}`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.data;
};

const uploadAvatar = async (fileUri: string) => {
  const form = new FormData();
  const filename = fileUri.split('/').pop() ?? 'avatar.jpg';
  form.append('avatar', { uri: fileUri, name: filename, type: mimeFromUri(fileUri) } as unknown as Blob);

  const { data } = await api.post<ApiEnvelope<Upload>>('/uploads/avatar', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.data;
};

export const uploadsApi = { myUploads, uploadDocument, uploadAvatar };
