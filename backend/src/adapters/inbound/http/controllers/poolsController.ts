import { Request, Response } from 'express';
import { CreatePool } from '../../../../core/application/usecases/pooling/CreatePool';
import { PoolRepository } from '../../../../core/ports/PoolRepository';
import { successResponse, errorResponse } from '../../../../shared/types/ApiResponse';

export class PoolsController {
  constructor(
    private readonly createPool: CreatePool,
    private readonly poolRepo: PoolRepository
  ) {}

  async create(req: Request, res: Response): Promise<void> {
    try {
      const { year, members } = req.body;
      if (!year || !Array.isArray(members) || members.length < 2) {
        res.status(400).json(errorResponse('year and at least 2 members are required'));
        return;
      }
      const result = await this.createPool.execute({ year: parseInt(year), members });
      res.status(201).json(successResponse(result));
    } catch (err) {
      const msg = (err as Error).message;
      res.status(400).json(errorResponse(msg));
    }
  }

  async getByYear(req: Request, res: Response): Promise<void> {
    try {
      const { year } = req.query;
      if (!year) {
        res.status(400).json(errorResponse('year is required'));
        return;
      }
      const pools = await this.poolRepo.findByYear(parseInt(year as string));
      res.json(successResponse(pools.map(p => p.toJSON())));
    } catch (err) {
      res.status(500).json(errorResponse((err as Error).message));
    }
  }
}
