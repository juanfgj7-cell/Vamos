const request = require('supertest');
const app = require('../../src/app');

describe('GET /health', () => {
  it('responde 200 con el estado del servicio (no requiere base de datos)', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: 'ok', app: 'VAMOS API' });
  });
});

describe('rutas no encontradas', () => {
  it('responde 404 con un mensaje descriptivo', async () => {
    const res = await request(app).get('/api/v1/esto-no-existe');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});

describe('endpoints protegidos', () => {
  it('rechaza sin token con 401', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
  });

  it('rechaza con token inválido con 401', async () => {
    const res = await request(app).get('/api/v1/auth/me').set('Authorization', 'Bearer token-invalido');
    expect(res.status).toBe(401);
  });
});
