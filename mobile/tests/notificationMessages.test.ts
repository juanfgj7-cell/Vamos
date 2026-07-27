import { DOMAIN_EVENTS, EVENT_MESSAGES } from '../src/realtime/notificationMessages';

describe('notificationMessages', () => {
  it('tiene un mensaje definido para cada evento del catálogo', () => {
    for (const event of DOMAIN_EVENTS) {
      expect(typeof EVENT_MESSAGES[event]).toBe('function');
    }
  });

  it('cada mensaje trae título y cuerpo no vacíos', () => {
    for (const event of DOMAIN_EVENTS) {
      const { title, body } = EVENT_MESSAGES[event]({});
      expect(title.length).toBeGreaterThan(0);
      expect(body.length).toBeGreaterThan(0);
    }
  });

  it('trip:finalized incluye el monto del pago en el cuerpo del mensaje', () => {
    const { body } = EVENT_MESSAGES['trip:finalized']({ monto: 25.5 });
    expect(body).toContain('25.50');
  });
});
