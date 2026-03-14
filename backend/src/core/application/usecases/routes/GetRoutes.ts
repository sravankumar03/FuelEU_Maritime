import { RouteRepository, RouteFilters } from '../../../ports/RouteRepository';
import { Route } from '../../../domain/entities/Route';

export class GetRoutes {
  constructor(private readonly routeRepo: RouteRepository) {}

  async execute(filters?: RouteFilters): Promise<Route[]> {
    return this.routeRepo.findAll(filters);
  }
}
