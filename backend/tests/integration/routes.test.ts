import request from 'supertest';
import { createApp } from '../../src/infrastructure/server/app';

const app = createApp();

describe('GET /routes', () => {
  it('returns all 5 seeded routes', async () => {
    const res = await request(app).get('/routes');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(5);
  });

  it('filters by vesselType', async () => {
    const res = await request(app).get('/routes?vesselType=Container');
    expect(res.status).toBe(200);
    expect(res.body.data.every((r: { vesselType: string }) => r.vesselType === 'Container')).toBe(true);
  });

  it('filters by year', async () => {
    const res = await request(app).get('/routes?year=2025');
    expect(res.status).toBe(200);
    expect(res.body.data.every((r: { year: number }) => r.year === 2025)).toBe(true);
    expect(res.body.data).toHaveLength(2);
  });
});

describe('POST /routes/:id/baseline', () => {
  it('sets a route as baseline', async () => {
    const res = await request(app).post('/routes/R002/baseline');
    expect(res.status).toBe(200);
    expect(res.body.data.isBaseline).toBe(true);
    expect(res.body.data.routeId).toBe('R002');
  });

  it('returns 404 for unknown routeId', async () => {
    const res = await request(app).post('/routes/UNKNOWN/baseline');
    expect(res.status).toBe(404);
  });
});

describe('GET /routes/comparison', () => {
  it('returns baseline, comparisons, and target', async () => {
    const res = await request(app).get('/routes/comparison');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('baseline');
    expect(res.body.data).toHaveProperty('comparisons');
    expect(res.body.data.target).toBe(89.3368);
  });
});

describe('GET /compliance/cb', () => {
  it('computes CB for a valid ship', async () => {
    const res = await request(app).get('/compliance/cb?shipId=R001&year=2024');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('cbGco2eq');
    expect(res.body.data.shipId).toBe('R001');
  });

  it('returns 400 when shipId missing', async () => {
    const res = await request(app).get('/compliance/cb?year=2024');
    expect(res.status).toBe(400);
  });
});

describe('/health', () => {
  it('returns ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});
