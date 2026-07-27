import { useEffect } from 'react';
import { connectSocket } from './socket';

// Suscribe un handler a un evento de dominio (booking:*, trip:*, payment:*, chat:*) mientras
// el componente está montado. Mismo patrón que ChatScreen ya usaba para 'chat:message',
// generalizado para no repetirlo en cada pantalla que necesita refrescarse en vivo.
export function useDomainEvent<T = unknown>(event: string, handler: (payload: T) => void, deps: ReadonlyArray<unknown> = []) {
  useEffect(() => {
    let active = true;
    let attachedSocket: Awaited<ReturnType<typeof connectSocket>> = null;

    connectSocket().then((socket) => {
      if (!active || !socket) return;
      attachedSocket = socket;
      socket.on(event, handler as (...args: unknown[]) => void);
    });

    return () => {
      active = false;
      attachedSocket?.off(event, handler as (...args: unknown[]) => void);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event, ...deps]);
}

// Igual que useDomainEvent pero para varios eventos que disparan el mismo handler
// (ej. "cualquier cosa cambió, vuelve a cargar"), sin abrir una suscripción por evento.
export function useDomainEvents<T = unknown>(events: ReadonlyArray<string>, handler: (payload: T) => void, deps: ReadonlyArray<unknown> = []) {
  useEffect(() => {
    let active = true;
    let attachedSocket: Awaited<ReturnType<typeof connectSocket>> = null;

    connectSocket().then((socket) => {
      if (!active || !socket) return;
      attachedSocket = socket;
      events.forEach((event) => socket.on(event, handler as (...args: unknown[]) => void));
    });

    return () => {
      active = false;
      events.forEach((event) => attachedSocket?.off(event, handler as (...args: unknown[]) => void));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [events.join(','), ...deps]);
}
