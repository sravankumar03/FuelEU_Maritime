import { PoolRepository } from '../../../ports/PoolRepository';
import { ComplianceRepository } from '../../../ports/ComplianceRepository';
import { Pool, PoolMember } from '../../../domain/entities/Pool';
import { generateId } from '../../../../shared/utils/calculateEnergy';

export interface PoolMemberInput {
  shipId: string;
}

export interface CreatePoolInput {
  year: number;
  members: PoolMemberInput[];
}

export interface PoolMemberResult {
  shipId: string;
  cbBefore: number;
  cbAfter: number;
}

export interface CreatePoolOutput {
  poolId: string;
  year: number;
  members: PoolMemberResult[];
  totalCbBefore: number;
  totalCbAfter: number;
  valid: boolean;
}

export class CreatePool {
  constructor(
    private readonly poolRepo: PoolRepository,
    private readonly complianceRepo: ComplianceRepository
  ) {}

  async execute(input: CreatePoolInput): Promise<CreatePoolOutput> {
    const { year, members } = input;

    if (members.length < 2) throw new Error('A pool requires at least 2 members');

    // Fetch compliance balances for all members
    const memberData: { shipId: string; cb: number }[] = [];
    for (const m of members) {
      const compliance = await this.complianceRepo.findByShipAndYear(m.shipId, year);
      if (!compliance) throw new Error(`No compliance record for ship ${m.shipId} year ${year}`);
      memberData.push({ shipId: m.shipId, cb: compliance.cbGco2eq });
    }

    const totalCbBefore = memberData.reduce((sum, m) => sum + m.cb, 0);

    // Rule: total CB must be >= 0 (pool must be compliant in aggregate)
    if (totalCbBefore < 0) {
      throw new Error(`Pool invalid: total CB (${totalCbBefore.toFixed(2)}) is negative. Sum must be ≥ 0.`);
    }

    // Greedy allocation: sort desc by CB, transfer surplus to deficits
    const sorted = [...memberData].sort((a, b) => b.cb - a.cb);
    const cbAfterMap: Record<string, number> = {};

    // Initialize
    for (const m of sorted) cbAfterMap[m.shipId] = m.cb;

    // Transfer surplus ships to deficit ships
    const surplusShips = sorted.filter(m => m.cb > 0);
    const deficitShips = sorted.filter(m => m.cb < 0);

    for (const deficit of deficitShips) {
      let remaining = Math.abs(deficit.cb);
      for (const surplus of surplusShips) {
        if (remaining <= 0) break;
        const available = cbAfterMap[surplus.shipId];
        if (available <= 0) continue;
        const transfer = Math.min(available, remaining);
        cbAfterMap[surplus.shipId] -= transfer;
        cbAfterMap[deficit.shipId] += transfer;
        remaining -= transfer;
      }
    }

    // Validate rules:
    // 1. Deficit ship cannot exit worse (cbAfter >= cbBefore for deficit ships)
    // 2. Surplus ship cannot exit negative
    for (const m of memberData) {
      const cbAfter = cbAfterMap[m.shipId];
      if (m.cb < 0 && cbAfter < m.cb) {
        throw new Error(`Pool rule violated: deficit ship ${m.shipId} exits worse (${cbAfter} < ${m.cb})`);
      }
      if (m.cb > 0 && cbAfter < 0) {
        throw new Error(`Pool rule violated: surplus ship ${m.shipId} exits negative (${cbAfter})`);
      }
    }

    const poolId = generateId();
    const poolMembers = memberData.map(
      m => new PoolMember({
        poolId,
        shipId: m.shipId,
        cbBefore: m.cb,
        cbAfter: cbAfterMap[m.shipId],
      })
    );

    const pool = new Pool({ id: poolId, year, members: poolMembers, createdAt: new Date() });
    await this.poolRepo.save(pool);

    return {
      poolId,
      year,
      members: poolMembers.map(m => ({
        shipId: m.shipId,
        cbBefore: m.cbBefore,
        cbAfter: m.cbAfter,
      })),
      totalCbBefore,
      totalCbAfter: poolMembers.reduce((s, m) => s + m.cbAfter, 0),
      valid: true,
    };
  }
}
