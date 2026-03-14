import { CreatePool } from '../../src/core/application/usecases/pooling/CreatePool';
import { InMemoryComplianceRepository, InMemoryPoolRepository } from '../../src/adapters/outbound/postgres/repositories/InMemoryRepositories';
import { ShipCompliance } from '../../src/core/domain/entities/ShipCompliance';

function makeCompliance(shipId: string, cb: number, year = 2025) {
  return new ShipCompliance({ id: `c-${shipId}`, shipId, year, cbGco2eq: cb, computedAt: new Date() });
}

describe('CreatePool', () => {
  let useCase: CreatePool;
  let complianceRepo: InMemoryComplianceRepository;
  let poolRepo: InMemoryPoolRepository;

  beforeEach(async () => {
    complianceRepo = new InMemoryComplianceRepository();
    poolRepo = new InMemoryPoolRepository();
    useCase = new CreatePool(poolRepo, complianceRepo);
  });

  it('creates a valid pool with surplus + deficit ships', async () => {
    await complianceRepo.save(makeCompliance('SurplusShip', 500000));
    await complianceRepo.save(makeCompliance('DeficitShip', -200000));

    const result = await useCase.execute({
      year: 2025,
      members: [{ shipId: 'SurplusShip' }, { shipId: 'DeficitShip' }],
    });

    expect(result.valid).toBe(true);
    expect(result.totalCbAfter).toBeGreaterThanOrEqual(0);
  });

  it('transfers surplus to deficit ship (greedy)', async () => {
    await complianceRepo.save(makeCompliance('S1', 300000));
    await complianceRepo.save(makeCompliance('S2', -100000));

    const result = await useCase.execute({
      year: 2025,
      members: [{ shipId: 'S1' }, { shipId: 'S2' }],
    });

    const s2After = result.members.find(m => m.shipId === 'S2')!.cbAfter;
    const s1After = result.members.find(m => m.shipId === 'S1')!.cbAfter;
    expect(s2After).toBeGreaterThanOrEqual(0);
    expect(s1After).toBeGreaterThanOrEqual(0);
  });

  it('rejects pool with negative total CB', async () => {
    await complianceRepo.save(makeCompliance('S1', -100000));
    await complianceRepo.save(makeCompliance('S2', -50000));

    await expect(useCase.execute({
      year: 2025,
      members: [{ shipId: 'S1' }, { shipId: 'S2' }],
    })).rejects.toThrow('Pool invalid');
  });

  it('throws if fewer than 2 members', async () => {
    await expect(useCase.execute({ year: 2025, members: [{ shipId: 'S1' }] }))
      .rejects.toThrow('at least 2');
  });

  it('throws if a member has no compliance record', async () => {
    await complianceRepo.save(makeCompliance('S1', 100000));
    await expect(useCase.execute({
      year: 2025,
      members: [{ shipId: 'S1' }, { shipId: 'GHOST' }],
    })).rejects.toThrow('No compliance record');
  });

  it('saves pool to repository', async () => {
    await complianceRepo.save(makeCompliance('SA', 200000));
    await complianceRepo.save(makeCompliance('SB', 100000));

    const result = await useCase.execute({
      year: 2025,
      members: [{ shipId: 'SA' }, { shipId: 'SB' }],
    });

    const saved = await poolRepo.findById(result.poolId);
    expect(saved).not.toBeNull();
    expect(saved?.members.length).toBe(2);
  });
});
