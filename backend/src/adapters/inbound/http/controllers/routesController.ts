import { Request, Response } from 'express';
import { GetRoutes } from '../../../../core/application/usecases/routes/GetRoutes';
import { SetBaselineRoute } from '../../../../core/application/usecases/routes/SetBaselineRoute';
import { CompareRoutes } from '../../../../core/application/usecases/routes/CompareRoutes';
import { successResponse, errorResponse } from '../../../../shared/types/ApiResponse';
import { VesselType, FuelType } from '../../../../core/domain/types/DomainTypes';

export class RoutesController {
  constructor(
    private readonly getRoutes: GetRoutes,
    private readonly setBaseline: SetBaselineRoute,
    private readonly compareRoutes: CompareRoutes
  ) {}

  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const { vesselType, fuelType, year } = req.query;
      const routes = await this.getRoutes.execute({
        vesselType: vesselType as VesselType | undefined,
        fuelType: fuelType as FuelType | undefined,
        year: year ? parseInt(year as string) : undefined,
      });
      res.json(successResponse(routes.map(r => r.toJSON())));
    } catch (err) {
      res.status(500).json(errorResponse((err as Error).message));
    }
  }

  async setBaselineRoute(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const route = await this.setBaseline.execute(id);
      res.json(successResponse(route.toJSON(), `Route ${id} set as baseline`));
    } catch (err) {
      const message = (err as Error).message;
      const status = message.includes('not found') ? 404 : 400;
      res.status(status).json(errorResponse(message));
    }
  }

  async compare(req: Request, res: Response): Promise<void> {
    try {
      const result = await this.compareRoutes.execute();
      res.json(successResponse(result));
    } catch (err) {
      res.status(500).json(errorResponse((err as Error).message));
    }
  }
}
