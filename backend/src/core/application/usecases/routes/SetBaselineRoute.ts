import { RouteRepository } from '../../../ports/RouteRepository';
import { Route } from '../../../domain/entities/Route';

export class SetBaselineRoute {
  constructor(private readonly routeRepo: RouteRepository) {}

  async execute(routeId: string): Promise<Route> {
    const route = await this.routeRepo.findByRouteId(routeId);
    if (!route) throw new Error(`Route not found: ${routeId}`);
    return this.routeRepo.setBaseline(routeId);
  }
}
