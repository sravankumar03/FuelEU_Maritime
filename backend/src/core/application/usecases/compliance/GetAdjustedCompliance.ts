import { ComplianceRepository } from '../../../ports/ComplianceRepository';
import { BankRepository } from '../../../ports/BankRepository';

export interface AdjustedCBOutput {
  shipId: string;
  year: number;
  cbGco2eq: number;
  bankedAmount: number;
  adjustedCb: number;
}

export class GetAdjustedCompliance {
  constructor(
    private readonly complianceRepo: ComplianceRepository,
    private readonly bankRepo: BankRepository
  ) {}

  async execute(shipId: string, year: number): Promise<AdjustedCBOutput> {
    const compliance = await this.complianceRepo.findByShipAndYear(shipId, year);
    if (!compliance) throw new Error(`No compliance record found for ship ${shipId} year ${year}`);

    const bankedAmount = await this.bankRepo.getTotalAvailable(shipId, year);
    const adjustedCb = compliance.cbGco2eq + bankedAmount;

    return {
      shipId,
      year,
      cbGco2eq: compliance.cbGco2eq,
      bankedAmount,
      adjustedCb,
    };
  }
}
