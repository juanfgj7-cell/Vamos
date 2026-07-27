jest.mock('../src/lib/api');
jest.mock('next/cache', () => ({ revalidatePath: jest.fn() }));

import { apiFetch } from '../src/lib/api';
import { revalidatePath } from 'next/cache';
import { updateUserStatus, reviewUpload, cancelTrip } from '../src/lib/admin-actions';

describe('admin-actions', () => {
  beforeEach(() => jest.clearAllMocks());

  it('updateUserStatus hace PATCH a /admin/users/:id/status y revalida /usuarios', async () => {
    await updateUserStatus('user-1', 'SUSPENDED');

    expect(apiFetch).toHaveBeenCalledWith('/admin/users/user-1/status', {
      method: 'PATCH',
      body: JSON.stringify({ status: 'SUSPENDED' }),
    });
    expect(revalidatePath).toHaveBeenCalledWith('/usuarios');
  });

  it('reviewUpload hace PATCH a /admin/uploads/:id y revalida /verificaciones', async () => {
    await reviewUpload('upload-1', 'APPROVED');

    expect(apiFetch).toHaveBeenCalledWith('/admin/uploads/upload-1', {
      method: 'PATCH',
      body: JSON.stringify({ status: 'APPROVED' }),
    });
    expect(revalidatePath).toHaveBeenCalledWith('/verificaciones');
  });

  it('cancelTrip hace POST a /admin/trips/:id/cancel con el motivo y revalida /viajes', async () => {
    await cancelTrip('trip-1', 'Conductor reportó una emergencia');

    expect(apiFetch).toHaveBeenCalledWith('/admin/trips/trip-1/cancel', {
      method: 'POST',
      body: JSON.stringify({ motivo: 'Conductor reportó una emergencia' }),
    });
    expect(revalidatePath).toHaveBeenCalledWith('/viajes');
  });
});
