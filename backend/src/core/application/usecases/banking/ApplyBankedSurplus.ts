import { BankRepository } from '../../../ports/BankRepository';
import { ComplianceRepository } from '../../../ports/ComplianceRepository';
import { generateId } from '../../../../shared/utils/calculateEnergy';
import { ShipCompliance } from '../../../domain/entities/ShipCompliance';

export interface ApplyBankedInput {
  shipId: string;
  year: number;
  amount: number;
}

export interface ApplyBankedOutput {
  shipId: string;
  year: number;
  cbBefore: number;
  applied: number;
  cbAfter: number;
}

export class ApplyBankedSurplus {
  constructor(
    private readonly bankRepo: BankRepository,
    private readonly complianceRepo: ComplianceRepository
  ) {}

  async execute(input: ApplyBankedInput): Promise<ApplyBankedOutput> {
    const { shipId, year, amount } = input;

    if (amount <= 0) throw new Error('Amount to apply must be positive');

    const available = await this.bankRepo.getTotalAvailable(shipId, year);
    if (available <= 0) throw new Error(`No banked surplus available for ship ${shipId}`);
    if (amount > available) {
      throw new Error(`Cannot apply ${amount}. Only ${available} available in bank.`);
    }

    const compliance = await this.complianceRepo.findByShipAndYear(shipId, year);
    if (!compliance) throw new Error(`No compliance record found for ship ${shipId} year ${year}`);

    const cbBefore = compliance.cbGco2eq;
    const cbAfter = cbBefore + amount;

    // Update compliance record
    const updatedCompliance = new ShipCompliance({
      id: compliance.id,
      shipId,
      year,
      cbGco2eq: cbAfter,
      computedAt: new Date(),
    });
    await this.complianceRepo.upsert(updatedCompliance);

    // Mark bank entries as applied (FIFO)
    const entries = await this.bankRepo.findByShipAndYear(shipId, year);
    let remaining = amount;
    for (const entry of entries) {
      if (remaining <= 0) break;
      const canApply = Math.min(entry.availableBalance(), remaining);
      if (canApply > 0) {
        const updated = entry.applyAmount(canApply);
        await this.bankRepo.update(updated);
        remaining -= canApply;
      }
    }

    return { shipId, year, cbBefore, applied: amount, cbAfter };
  }
}
