jest.mock('../../src/infrastructure/database/user.repository');

const userRepo = require('../../src/infrastructure/database/user.repository');
const pushService = require('../../src/infrastructure/notifications/push.service');

describe('push.service.notifyEvent', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn().mockResolvedValue({ ok: true });
  });

  it('no envía nada si el usuario no tiene pushToken registrado', async () => {
    userRepo.findById.mockResolvedValue({ id: 'u1', pushToken: null });
    await pushService.notifyEvent('u1', 'booking:created', {});
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('no envía nada para eventos que no están en el catálogo (ej. trip:location)', async () => {
    userRepo.findById.mockResolvedValue({ id: 'u1', pushToken: 'ExponentPushToken[abc]' });
    await pushService.notifyEvent('u1', 'trip:location', { lat: 1, lng: 2 });
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('envía un push a la Expo Push API cuando el usuario tiene token y el evento es conocido', async () => {
    userRepo.findById.mockResolvedValue({ id: 'u1', pushToken: 'ExponentPushToken[abc]' });
    await pushService.notifyEvent('u1', 'booking:accepted', { bookingId: 'b1' });

    expect(global.fetch).toHaveBeenCalledWith(
      'https://exp.host/--/api/v2/push/send',
      expect.objectContaining({ method: 'POST' }),
    );
    const body = JSON.parse(global.fetch.mock.calls[0][1].body);
    expect(body.to).toBe('ExponentPushToken[abc]');
    expect(body.title).toBe('Reserva aceptada');
  });

  it('nunca lanza: si fetch falla, se traga el error', async () => {
    userRepo.findById.mockResolvedValue({ id: 'u1', pushToken: 'tok' });
    global.fetch.mockRejectedValue(new Error('network down'));
    await expect(pushService.notifyEvent('u1', 'booking:accepted', {})).resolves.toBeUndefined();
  });
});
