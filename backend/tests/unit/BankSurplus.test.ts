import { BankSurplus } from '../../src/core/application/usecases/banking/BankSurplus';
import { InMemoryComplianceRepository, InMemoryBankRepository } from '../../src/adapters/outbound/postgres/repositories/InMemoryRepositories';
import { ShipCompliance } from '../../src/core/domain/entities/ShipCompliance';

function makeCompliance(shipId: string, cb: number) {
  return new ShipCompliance({ id: `c-${shipId}`, shipId, year: 2024, cbGco2eq: cb, computedAt: new Date() });
}

describe('BankSurplus', () => {
  let useCase: BankSurplus;
  let bankRepo: InMemoryBankRepository;
  let complianceRepo: InMemoryComplianceRepository;

  beforeEach(async () => {
    complianceRepo = new InMemoryComplianceRepository();
    bankRepo = new InMemoryBankRepository();
    useCase = new BankSurplus(bankRepo, complianceRepo);
    await complianceRepo.save(makeCompliance('S001', 500000));
  });

  it('banks a valid positive CB amount', async () => {
    const result = await useCase.execute({ shipId: 'S001', year: 2024, amount: 300000 });
    expect(result.amountBanked).toBe(300000);
    expect(result.availableBalance).toBe(300000);
  });

  it('throws if amount exceeds CB surplus', async () => {
    await expect(useCase.execute({ shipId: 'S001', year: 2024, amount: 999999 }))
      .rejects.toThrow('Cannot bank');
  });

  it('throws if ship has no surplus', async () => {
    await complianceRepo.save(makeCompliance('S002', -100));
    await expect(useCase.execute({ shipId: 'S002', year: 2024, amount: 50 }))
      .rejects.toThrow('no surplus CB');
  });

  it('throws if amount is zero or negative', async () => {
    await expect(useCase.execute({ shipId: 'S001', year: 2024, amount: 0 }))
      .rejects.toThrow('positive');
  });

  it('throws if no compliance record exists', async () => {
    await expect(useCase.execute({ shipId: 'GHOST', year: 2024, amount: 100 }))
      .rejects.toThrow('No compliance record');
  });
});
