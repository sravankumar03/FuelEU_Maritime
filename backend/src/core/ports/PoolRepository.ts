import { Pool } from '../domain/entities/Pool';

export interface PoolRepository {
  findById(id: string): Promise<Pool | null>;
  findByYear(year: number): Promise<Pool[]>;
  save(pool: Pool): Promise<Pool>;
}
