import { Request, Response } from 'express';
import { BankSurplus } from '../../../../core/application/usecases/banking/BankSurplus';
import { ApplyBankedSurplus } from '../../../../core/application/usecases/banking/ApplyBankedSurplus';
import { BankRepository } from '../../../../core/ports/BankRepository';
import { successResponse, errorResponse } from '../../../../shared/types/ApiResponse';

export class BankingController {
  constructor(
    private readonly bankSurplus: BankSurplus,
    private readonly applyBanked: ApplyBankedSurplus,
    private readonly bankRepo: BankRepository
  ) {}

  async getRecords(req: Request, res: Response): Promise<void> {
    try {
      const { shipId, year } = req.query;
      if (!shipId || !year) {
        res.status(400).json(errorResponse('shipId and year are required'));
        return;
      }
      const entries = await this.bankRepo.findByShipAndYear(
        shipId as string,
        parseInt(year as string)
      );
      const total = await this.bankRepo.getTotalAvailable(
        shipId as string,
        parseInt(year as string)
      );
      res.json(successResponse({ entries: entries.map(e => e.toJSON()), totalAvailable: total }));
    } catch (err) {
      res.status(500).json(errorResponse((err as Error).message));
    }
  }

  async bank(req: Request, res: Response): Promise<void> {
    try {
      const { shipId, year, amount } = req.body;
      if (!shipId || !year || amount === undefined) {
        res.status(400).json(errorResponse('shipId, year, and amount are required'));
        return;
      }
      const result = await this.bankSurplus.execute({ shipId, year: parseInt(year), amount: parseFloat(amount) });
      res.json(successResponse(result));
    } catch (err) {
      const msg = (err as Error).message;
      res.status(msg.includes('not found') || msg.includes('no surplus') ? 400 : 500).json(errorResponse(msg));
    }
  }

  async apply(req: Request, res: Response): Promise<void> {
    try {
      const { shipId, year, amount } = req.body;
      if (!shipId || !year || amount === undefined) {
        res.status(400).json(errorResponse('shipId, year, and amount are required'));
        return;
      }
      const result = await this.applyBanked.execute({ shipId, year: parseInt(year), amount: parseFloat(amount) });
      res.json(successResponse(result));
    } catch (err) {
      const msg = (err as Error).message;
      res.status(400).json(errorResponse(msg));
    }
  }
}
