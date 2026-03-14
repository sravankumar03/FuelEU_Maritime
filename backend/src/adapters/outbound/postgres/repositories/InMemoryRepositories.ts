import { ComplianceRepository } from '../../../../core/ports/ComplianceRepository';
import { BankRepository } from '../../../../core/ports/BankRepository';
import { PoolRepository } from '../../../../core/ports/PoolRepository';
import { ShipCompliance } from '../../../../core/domain/entities/ShipCompliance';
import { BankEntry } from '../../../../core/domain/entities/BankEntry';
import { Pool } from '../../../../core/domain/entities/Pool';

export class InMemoryComplianceRepository implements ComplianceRepository {
  private records = new Map<string, ShipCompliance>();

  private key(shipId: string, year: number) { return `${shipId}:${year}`; }

  async findByShipAndYear(shipId: string, year: number): Promise<ShipCompliance | null> {
    return this.records.get(this.key(shipId, year)) ?? null;
  }

  async save(c: ShipCompliance): Promise<ShipCompliance> {
    this.records.set(this.key(c.shipId, c.year), c);
    return c;
  }

  async upsert(c: ShipCompliance): Promise<ShipCompliance> {
    return this.save(c);
  }
}

export class InMemoryBankRepository implements BankRepository {
  private entries: BankEntry[] = [];

  async findByShipAndYear(shipId: string, year: number): Promise<BankEntry[]> {
    return this.entries.filter(e => e.shipId === shipId && e.year === year);
  }

  async getTotalAvailable(shipId: string, year: number): Promise<number> {
    const entries = await this.findByShipAndYear(shipId, year);
    return entries.reduce((sum, e) => sum + e.availableBalance(), 0);
  }

  async save(entry: BankEntry): Promise<BankEntry> {
    this.entries.push(entry);
    return entry;
  }

  async update(entry: BankEntry): Promise<BankEntry> {
    const idx = this.entries.findIndex(e => e.id === entry.id);
    if (idx === -1) throw new Error(`BankEntry not found: ${entry.id}`);
    this.entries[idx] = entry;
    return entry;
  }
}

export class InMemoryPoolRepository implements PoolRepository {
  private pools = new Map<string, Pool>();

  async findById(id: string): Promise<Pool | null> {
    return this.pools.get(id) ?? null;
  }

  async findByYear(year: number): Promise<Pool[]> {
    return Array.from(this.pools.values()).filter(p => p.year === year);
  }

  async save(pool: Pool): Promise<Pool> {
    this.pools.set(pool.id, pool);
    return pool;
  }
}
