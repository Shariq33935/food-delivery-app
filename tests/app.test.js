const request = require('supertest');
const app = require('../src/app');

describe('API', () => {
  test('GET /health returns ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  test('GET /api/version returns a version', async () => {
    const res = await request(app).get('/api/version');
    expect(res.status).toBe(200);
    expect(res.body.version).toMatch(/^\d+\.\d+\.\d+$/);
  });

  test('GET /api/menu returns items', async () => {
    const res = await request(app).get('/api/menu');
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
  });

  test('POST /api/order totals using server prices', async () => {
    const res = await request(app).post('/api/order').send({ items: [{ id: 1, qty: 2 }] });
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ subtotal: 1300, total: 1450 });
  });

  test('POST /api/order rejects an unknown item', async () => {
    const res = await request(app).post('/api/order').send({ items: [{ id: 99, qty: 1 }] });
    expect(res.status).toBe(400);
  });

  test('POST /api/order rejects an empty order', async () => {
    const res = await request(app).post('/api/order').send({ items: [] });
    expect(res.status).toBe(400);
  });
});
