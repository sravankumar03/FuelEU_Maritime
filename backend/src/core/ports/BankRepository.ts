import { BankEntry } from '../domain/entities/BankEntry';

export interface BankRepository {
  findByShipAndYear(shipId: string, year: number): Promise<BankEntry[]>;
  getTotalAvailable(shipId: string, year: number): Promise<number>;
  save(entry: BankEntry): Promise<BankEntry>;
  update(entry: BankEntry): Promise<BankEntry>;
}
