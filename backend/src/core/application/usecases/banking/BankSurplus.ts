import { BankRepository } from '../../../ports/BankRepository';
import { ComplianceRepository } from '../../../ports/ComplianceRepository';
import { BankEntry } from '../../../domain/entities/BankEntry';
import { generateId } from '../../../../shared/utils/calculateEnergy';

export interface BankSurplusInput {
  shipId: string;
  year: number;
  amount: number;
}

export interface BankSurplusOutput {
  entryId: string;
  shipId: string;
  year: number;
  amountBanked: number;
  availableBalance: number;
}

export class BankSurplus {
  constructor(
    private readonly bankRepo: BankRepository,
    private readonly complianceRepo: ComplianceRepository
  ) {}

  async execute(input: BankSurplusInput): Promise<BankSurplusOutput> {
    const { shipId, year, amount } = input;

    if (amount <= 0) throw new Error('Amount to bank must be positive');

    const compliance = await this.complianceRepo.findByShipAndYear(shipId, year);
    if (!compliance) throw new Error(`No compliance record found for ship ${shipId} year ${year}`);
    if (!compliance.isSurplus()) throw new Error(`Ship ${shipId} has no surplus CB to bank`);
    if (amount > compliance.cbGco2eq) {
      throw new Error(`Cannot bank ${amount}. CB surplus is only ${compliance.cbGco2eq}`);
    }

    const entry = new BankEntry({
      id: generateId(),
      shipId,
      year,
      amountGco2eq: amount,
      appliedGco2eq: 0,
      createdAt: new Date(),
    });

    const saved = await this.bankRepo.save(entry);
    const totalAvailable = await this.bankRepo.getTotalAvailable(shipId, year);

    return {
      entryId: saved.id,
      shipId,
      year,
      amountBanked: amount,
      availableBalance: totalAvailable,
    };
  }
}
