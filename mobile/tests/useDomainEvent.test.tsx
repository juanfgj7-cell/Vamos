jest.mock('../src/realtime/socket');

import { renderHook, waitFor } from '@testing-library/react-native';
import { connectSocket } from '../src/realtime/socket';
import { useDomainEvent, useDomainEvents } from '../src/realtime/useDomainEvent';

const makeFakeSocket = () => ({
  on: jest.fn(),
  off: jest.fn(),
});

describe('useDomainEvent', () => {
  beforeEach(() => jest.clearAllMocks());

  it('se suscribe al evento vía connectSocket() al montar', async () => {
    const socket = makeFakeSocket();
    (connectSocket as jest.Mock).mockResolvedValue(socket);
    const handler = jest.fn();

    await renderHook(() => useDomainEvent('booking:created', handler));

    await waitFor(() => expect(socket.on).toHaveBeenCalledWith('booking:created', handler));
  });

  it('se desuscribe al desmontar', async () => {
    const socket = makeFakeSocket();
    (connectSocket as jest.Mock).mockResolvedValue(socket);
    const handler = jest.fn();

    const { unmount } = await renderHook(() => useDomainEvent('booking:created', handler));
    await waitFor(() => expect(socket.on).toHaveBeenCalled());

    await unmount();
    expect(socket.off).toHaveBeenCalledWith('booking:created', handler);
  });

  it('no se suscribe si connectSocket() devuelve null (sin sesión)', async () => {
    (connectSocket as jest.Mock).mockResolvedValue(null);
    const handler = jest.fn();

    await renderHook(() => useDomainEvent('booking:created', handler));

    await waitFor(() => expect(connectSocket).toHaveBeenCalled());
  });
});

describe('useDomainEvents', () => {
  beforeEach(() => jest.clearAllMocks());

  it('suscribe el mismo handler a múltiples eventos con una sola conexión', async () => {
    const socket = makeFakeSocket();
    (connectSocket as jest.Mock).mockResolvedValue(socket);
    const handler = jest.fn();

    await renderHook(() => useDomainEvents(['booking:created', 'trip:started'], handler));

    await waitFor(() => {
      expect(socket.on).toHaveBeenCalledWith('booking:created', handler);
      expect(socket.on).toHaveBeenCalledWith('trip:started', handler);
    });
  });
});
