import request from 'supertest';
import { createApp } from '../../src/infrastructure/server/app';

describe('Banking endpoints', () => {
  const app = createApp();

  async function computeCB(shipId: string, year: number) {
    return request(app).get(`/compliance/cb?shipId=${shipId}&year=${year}`);
  }

  it('banks surplus CB for compliant ship R002', async () => {
    await computeCB('R002', 2024);
    const res = await request(app)
      .post('/banking/bank')
      .send({ shipId: 'R002', year: 2024, amount: 100000 });
    expect(res.status).toBe(200);
    expect(res.body.data.amountBanked).toBe(100000);
  });

  it('rejects banking on deficit ship R003', async () => {
    await computeCB('R003', 2024);
    const res = await request(app)
      .post('/banking/bank')
      .send({ shipId: 'R003', year: 2024, amount: 100000 });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/no surplus CB/i);
  });

  it('applies banked surplus correctly', async () => {
    await computeCB('R004', 2025);
    await request(app).post('/banking/bank').send({ shipId: 'R004', year: 2025, amount: 10000 });
    const res = await request(app)
      .post('/banking/apply')
      .send({ shipId: 'R004', year: 2025, amount: 5000 });
    expect(res.status).toBe(200);
    expect(res.body.data.applied).toBe(5000);
    expect(res.body.data.cbAfter).toBeGreaterThan(res.body.data.cbBefore);
  });

  it('rejects over-application of banked surplus', async () => {
    await computeCB('R005', 2025); // R005: ghg=90.5 → deficit, has no bank
    // first ensure R002 has bank from prior test
    const res = await request(app)
      .post('/banking/apply')
      .send({ shipId: 'R002', year: 2024, amount: 999999999 });
    expect(res.status).toBe(400);
  });
});

describe('Pools endpoints', () => {
  const app = createApp();

  async function computeCB(shipId: string, year: number) {
    return request(app).get(`/compliance/cb?shipId=${shipId}&year=${year}`);
  }

  // R002 (ghg=88.0) and R005 (ghg=90.5) at year=2025
  // R002 CB ≈ +263M, R005 CB ≈ -236M → sum ≈ +27M → valid pool
  it('creates a valid pool where surplus covers deficit', async () => {
    await computeCB('R002', 2025);
    await computeCB('R005', 2025);
    const res = await request(app)
      .post('/pools')
      .send({ year: 2025, members: [{ shipId: 'R002' }, { shipId: 'R005' }] });
    expect(res.status).toBe(201);
    expect(res.body.data.valid).toBe(true);
    expect(res.body.data.members).toHaveLength(2);
    // deficit ship R005 should be at 0 or positive after allocation
    const r005 = res.body.data.members.find((m: { shipId: string }) => m.shipId === 'R005');
    expect(r005.cbAfter).toBeGreaterThanOrEqual(0);
  });

  it('rejects pool with fewer than 2 members', async () => {
    await computeCB('R002', 2025);
    const res = await request(app)
      .post('/pools')
      .send({ year: 2025, members: [{ shipId: 'R002' }] });
    expect(res.status).toBe(400);
  });

  it('rejects pool with negative aggregate CB', async () => {
    // Both R003 and R005 are deficit ships → sum negative
    await computeCB('R003', 2025);
    await computeCB('R005', 2025);
    const res = await request(app)
      .post('/pools')
      .send({ year: 2025, members: [{ shipId: 'R003' }, { shipId: 'R005' }] });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/Pool invalid/);
  });
});
