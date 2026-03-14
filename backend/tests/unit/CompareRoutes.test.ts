import { CompareRoutes } from '../../src/core/application/usecases/routes/CompareRoutes';
import { InMemoryRouteRepository } from '../../src/adapters/outbound/postgres/repositories/InMemoryRouteRepository';

describe('CompareRoutes', () => {
  let useCase: CompareRoutes;

  beforeEach(() => {
    useCase = new CompareRoutes(new InMemoryRouteRepository());
  });

  it('returns baseline and comparison routes', async () => {
    const result = await useCase.execute();
    expect(result.baseline).not.toBeNull();
    expect(result.baseline?.isBaseline).toBe(true);
    expect(result.comparisons.length).toBeGreaterThan(0);
  });

  it('marks routes above target as non-compliant', async () => {
    const result = await useCase.execute();
    // R003 ghgIntensity=93.5 > 89.3368 → not compliant
    const r003 = result.comparisons.find(r => r.routeId === 'R003');
    expect(r003?.compliant).toBe(false);
  });

  it('marks routes below target as compliant', async () => {
    const result = await useCase.execute();
    // R002 ghgIntensity=88.0 < 89.3368 → compliant
    const r002 = result.comparisons.find(r => r.routeId === 'R002');
    expect(r002?.compliant).toBe(true);
  });

  it('computes percentDiff correctly vs baseline', async () => {
    const result = await useCase.execute();
    // baseline R001=91.0; R003=93.5 → percentDiff = ((93.5/91.0)-1)*100 ≈ 2.747
    const r003 = result.comparisons.find(r => r.routeId === 'R003');
    expect(r003?.percentDiff).toBeCloseTo(2.747, 1);
  });

  it('includes target intensity in result', async () => {
    const result = await useCase.execute();
    expect(result.target).toBe(89.3368);
  });
});
