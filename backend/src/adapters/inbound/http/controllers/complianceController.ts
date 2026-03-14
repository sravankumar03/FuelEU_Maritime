import { Request, Response } from 'express';
import { ComputeComplianceBalance } from '../../../../core/application/usecases/compliance/ComputeComplianceBalance';
import { GetAdjustedCompliance } from '../../../../core/application/usecases/compliance/GetAdjustedCompliance';
import { successResponse, errorResponse } from '../../../../shared/types/ApiResponse';

export class ComplianceController {
  constructor(
    private readonly computeCB: ComputeComplianceBalance,
    private readonly getAdjusted: GetAdjustedCompliance
  ) {}

  async getCB(req: Request, res: Response): Promise<void> {
    try {
      const { shipId, year } = req.query;
      if (!shipId || !year) {
        res.status(400).json(errorResponse('shipId and year are required'));
        return;
      }
      const result = await this.computeCB.execute({
        shipId: shipId as string,
        year: parseInt(year as string),
      });
      res.json(successResponse(result));
    } catch (err) {
      const msg = (err as Error).message;
      res.status(msg.includes('not found') ? 404 : 500).json(errorResponse(msg));
    }
  }

  async getAdjustedCB(req: Request, res: Response): Promise<void> {
    try {
      const { shipId, year } = req.query;
      if (!shipId || !year) {
        res.status(400).json(errorResponse('shipId and year are required'));
        return;
      }
      const result = await this.getAdjusted.execute(
        shipId as string,
        parseInt(year as string)
      );
      res.json(successResponse(result));
    } catch (err) {
      const msg = (err as Error).message;
      res.status(msg.includes('not found') ? 404 : 500).json(errorResponse(msg));
    }
  }
}
