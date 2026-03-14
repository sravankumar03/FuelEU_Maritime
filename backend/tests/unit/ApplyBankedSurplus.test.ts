import { ApplyBankedSurplus } from '../../src/core/application/usecases/banking/ApplyBankedSurplus';
import { BankSurplus } from '../../src/core/application/usecases/banking/BankSurplus';
import { InMemoryComplianceRepository, InMemoryBankRepository } from '../../src/adapters/outbound/postgres/repositories/InMemoryRepositories';
import { ShipCompliance } from '../../src/core/domain/entities/ShipCompliance';

function makeCompliance(shipId: string, cb: number) {
  return new ShipCompliance({ id: `c-${shipId}`, shipId, year: 2025, cbGco2eq: cb, computedAt: new Date() });
}

describe('ApplyBankedSurplus', () => {
  let applyUseCase: ApplyBankedSurplus;
  let bankUseCase: BankSurplus;
  let bankRepo: InMemoryBankRepository;
  let complianceRepo: InMemoryComplianceRepository;

  beforeEach(async () => {
    complianceRepo = new InMemoryComplianceRepository();
    bankRepo = new InMemoryBankRepository();
    bankUseCase = new BankSurplus(bankRepo, complianceRepo);
    applyUseCase = new ApplyBankedSurplus(bankRepo, complianceRepo);

    // Ship has surplus 500k, banks 300k
    await complianceRepo.save(makeCompliance('S001', 500000));
    await bankUseCase.execute({ shipId: 'S001', year: 2025, amount: 300000 });
  });

  it('applies banked surplus and increases CB', async () => {
    const result = await applyUseCase.execute({ shipId: 'S001', year: 2025, amount: 100000 });
    expect(result.cbBefore).toBe(500000);
    expect(result.applied).toBe(100000);
    expect(result.cbAfter).toBe(600000);
  });

  it('throws if amount exceeds available bank', async () => {
    await expect(applyUseCase.execute({ shipId: 'S001', year: 2025, amount: 999999 }))
      .rejects.toThrow('Cannot apply');
  });

  it('throws if no bank entries exist', async () => {
    await complianceRepo.save(makeCompliance('S002', -100000));
    await expect(applyUseCase.execute({ shipId: 'S002', year: 2025, amount: 50000 }))
      .rejects.toThrow('No banked surplus available');
  });

  it('correctly depletes FIFO bank entries', async () => {
    // Bank another 100k
    await bankUseCase.execute({ shipId: 'S001', year: 2025, amount: 100000 });
    // Apply full first entry (300k)
    await applyUseCase.execute({ shipId: 'S001', year: 2025, amount: 300000 });
    const remaining = await bankRepo.getTotalAvailable('S001', 2025);
    expect(remaining).toBe(100000);
  });
});
