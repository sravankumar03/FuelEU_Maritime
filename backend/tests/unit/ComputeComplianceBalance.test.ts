import { ComputeComplianceBalance } from '../../src/core/application/usecases/compliance/ComputeComplianceBalance';
import { InMemoryComplianceRepository } from '../../src/adapters/outbound/postgres/repositories/InMemoryRepositories';
import { InMemoryRouteRepository } from '../../src/adapters/outbound/postgres/repositories/InMemoryRouteRepository';

describe('ComputeComplianceBalance', () => {
  let useCase: ComputeComplianceBalance;
  let complianceRepo: InMemoryComplianceRepository;
  let routeRepo: InMemoryRouteRepository;

  beforeEach(() => {
    complianceRepo = new InMemoryComplianceRepository();
    routeRepo = new InMemoryRouteRepository();
    useCase = new ComputeComplianceBalance(complianceRepo, routeRepo);
  });

  it('computes surplus CB for a compliant route (R002, LNG 88.0)', async () => {
    // R002: ghgIntensity=88.0, fuelConsumption=4800
    // energy = 4800 * 41000 = 196,800,000 MJ
    // CB = (89.3368 - 88.0) * 196,800,000 ≈ 263M
    const result = await useCase.execute({ shipId: 'R002', year: 2024 });
    expect(result.isSurplus).toBe(true);
    expect(result.cbGco2eq).toBeCloseTo(263082240, -3); // within 1000
  });

  it('computes deficit CB for a non-compliant route (R003, MGO 93.5)', async () => {
    // R003: ghgIntensity=93.5, fuelConsumption=5100
    // energy = 5100 * 41000 = 209,100,000 MJ
    // CB = (89.3368 - 93.5) * 209,100,000 = negative
    const result = await useCase.execute({ shipId: 'R003', year: 2024 });
    expect(result.isSurplus).toBe(false);
    expect(result.cbGco2eq).toBeLessThan(0);
  });

  it('throws if ship/route not found', async () => {
    await expect(useCase.execute({ shipId: 'UNKNOWN', year: 2024 })).rejects.toThrow('No route data found');
  });

  it('stores the compliance record after computing', async () => {
    await useCase.execute({ shipId: 'R001', year: 2024 });
    const stored = await complianceRepo.findByShipAndYear('R001', 2024);
    expect(stored).not.toBeNull();
    expect(stored?.shipId).toBe('R001');
  });
});
