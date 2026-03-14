import { PrismaClient } from '@prisma/client';
import { ComplianceRepository } from '../../../../core/ports/ComplianceRepository';
import { BankRepository } from '../../../../core/ports/BankRepository';
import { PoolRepository } from '../../../../core/ports/PoolRepository';
import { ShipCompliance } from '../../../../core/domain/entities/ShipCompliance';
import { BankEntry } from '../../../../core/domain/entities/BankEntry';
import { Pool, PoolMember } from '../../../../core/domain/entities/Pool';

// ── Compliance ────────────────────────────────────────────────────────────────

export class PostgresComplianceRepository implements ComplianceRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findByShipAndYear(shipId: string, year: number): Promise<ShipCompliance | null> {
    const r = await this.prisma.ship_compliance.findUnique({
      where: { ship_id_year: { ship_id: shipId, year } },
    });
    if (!r) return null;
    return new ShipCompliance({ id: r.id, shipId: r.ship_id, year: r.year, cbGco2eq: r.cb_gco2eq, computedAt: r.computed_at });
  }

  async save(c: ShipCompliance): Promise<ShipCompliance> {
    const r = await this.prisma.ship_compliance.create({
      data: { id: c.id, ship_id: c.shipId, year: c.year, cb_gco2eq: c.cbGco2eq, computed_at: c.computedAt },
    });
    return new ShipCompliance({ id: r.id, shipId: r.ship_id, year: r.year, cbGco2eq: r.cb_gco2eq, computedAt: r.computed_at });
  }

  async upsert(c: ShipCompliance): Promise<ShipCompliance> {
    const r = await this.prisma.ship_compliance.upsert({
      where: { ship_id_year: { ship_id: c.shipId, year: c.year } },
      update: { cb_gco2eq: c.cbGco2eq, computed_at: c.computedAt },
      create: { id: c.id, ship_id: c.shipId, year: c.year, cb_gco2eq: c.cbGco2eq, computed_at: c.computedAt },
    });
    return new ShipCompliance({ id: r.id, shipId: r.ship_id, year: r.year, cbGco2eq: r.cb_gco2eq, computedAt: r.computed_at });
  }
}

// ── Bank ──────────────────────────────────────────────────────────────────────

export class PostgresBankRepository implements BankRepository {
  constructor(private readonly prisma: PrismaClient) {}

  private toEntity(r: { id: string; ship_id: string; year: number; amount_gco2eq: number; applied_gco2eq: number; created_at: Date }): BankEntry {
    return new BankEntry({ id: r.id, shipId: r.ship_id, year: r.year, amountGco2eq: r.amount_gco2eq, appliedGco2eq: r.applied_gco2eq, createdAt: r.created_at });
  }

  async findByShipAndYear(shipId: string, year: number): Promise<BankEntry[]> {
    const rows = await this.prisma.bank_entries.findMany({
      where: { ship_id: shipId, year },
      orderBy: { created_at: 'asc' },
    });
    return (rows as Parameters<typeof this.toEntity>[0][]).map(r => this.toEntity(r));
  }

  async getTotalAvailable(shipId: string, year: number): Promise<number> {
    const entries = await this.findByShipAndYear(shipId, year);
    return entries.reduce((s, e) => s + e.availableBalance(), 0);
  }

  async save(entry: BankEntry): Promise<BankEntry> {
    const r = await this.prisma.bank_entries.create({
      data: { id: entry.id, ship_id: entry.shipId, year: entry.year, amount_gco2eq: entry.amountGco2eq, applied_gco2eq: entry.appliedGco2eq, created_at: entry.createdAt },
    });
    return this.toEntity(r);
  }

  async update(entry: BankEntry): Promise<BankEntry> {
    const r = await this.prisma.bank_entries.update({
      where: { id: entry.id },
      data: { applied_gco2eq: entry.appliedGco2eq },
    });
    return this.toEntity(r);
  }
}

// ── Pool ──────────────────────────────────────────────────────────────────────

export class PostgresPoolRepository implements PoolRepository {
  constructor(private readonly prisma: PrismaClient) {}

  private toEntity(r: { id: string; year: number; created_at: Date; members: { pool_id: string; ship_id: string; cb_before: number; cb_after: number }[] }): Pool {
    const members = r.members.map(m => new PoolMember({ poolId: m.pool_id, shipId: m.ship_id, cbBefore: m.cb_before, cbAfter: m.cb_after }));
    return new Pool({ id: r.id, year: r.year, members, createdAt: r.created_at });
  }

  async findById(id: string): Promise<Pool | null> {
    const r = await this.prisma.pools.findUnique({ where: { id }, include: { members: true } });
    return r ? this.toEntity(r) : null;
  }

  async findByYear(year: number): Promise<Pool[]> {
    const rows = await this.prisma.pools.findMany({ where: { year }, include: { members: true } });
    return (rows as Parameters<typeof this.toEntity>[0][]).map(r => this.toEntity(r));
  }

  async save(pool: Pool): Promise<Pool> {
    const r = await this.prisma.pools.create({
      data: {
        id: pool.id,
        year: pool.year,
        created_at: pool.createdAt,
        members: {
          create: pool.members.map(m => ({
            ship_id: m.shipId,
            cb_before: m.cbBefore,
            cb_after: m.cbAfter,
          })),
        },
      },
      include: { members: true },
    });
    return this.toEntity(r);
  }
}
