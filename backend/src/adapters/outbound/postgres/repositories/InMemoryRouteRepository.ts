import { RouteRepository, RouteFilters } from '../../../../core/ports/RouteRepository';
import { Route, RouteProps } from '../../../../core/domain/entities/Route';
import { VesselType, FuelType } from '../../../../core/domain/types/DomainTypes';

const seedData: RouteProps[] = [
  { id: '1', routeId: 'R001', vesselType: 'Container', fuelType: 'HFO', year: 2024, ghgIntensity: 91.0, fuelConsumption: 5000, distance: 12000, totalEmissions: 4500, isBaseline: true, createdAt: new Date() },
  { id: '2', routeId: 'R002', vesselType: 'BulkCarrier', fuelType: 'LNG', year: 2024, ghgIntensity: 88.0, fuelConsumption: 4800, distance: 11500, totalEmissions: 4200, isBaseline: false, createdAt: new Date() },
  { id: '3', routeId: 'R003', vesselType: 'Tanker', fuelType: 'MGO', year: 2024, ghgIntensity: 93.5, fuelConsumption: 5100, distance: 12500, totalEmissions: 4700, isBaseline: false, createdAt: new Date() },
  { id: '4', routeId: 'R004', vesselType: 'RoRo', fuelType: 'HFO', year: 2025, ghgIntensity: 89.2, fuelConsumption: 4900, distance: 11800, totalEmissions: 4300, isBaseline: false, createdAt: new Date() },
  { id: '5', routeId: 'R005', vesselType: 'Container', fuelType: 'LNG', year: 2025, ghgIntensity: 90.5, fuelConsumption: 4950, distance: 11900, totalEmissions: 4400, isBaseline: false, createdAt: new Date() },
];

export class InMemoryRouteRepository implements RouteRepository {
  private routes: Map<string, Route>;

  constructor(initial = seedData) {
    this.routes = new Map(initial.map(r => [r.routeId, new Route(r)]));
  }

  async findAll(filters?: RouteFilters): Promise<Route[]> {
    let result = Array.from(this.routes.values());
    if (filters?.vesselType) result = result.filter(r => r.vesselType === filters.vesselType);
    if (filters?.fuelType) result = result.filter(r => r.fuelType === filters.fuelType);
    if (filters?.year) result = result.filter(r => r.year === filters.year);
    return result;
  }

  async findById(id: string): Promise<Route | null> {
    return Array.from(this.routes.values()).find(r => r.id === id) ?? null;
  }

  async findByRouteId(routeId: string): Promise<Route | null> {
    return this.routes.get(routeId) ?? null;
  }

  async findBaseline(): Promise<Route | null> {
    return Array.from(this.routes.values()).find(r => r.isBaseline) ?? null;
  }

  async setBaseline(routeId: string): Promise<Route> {
    // Clear existing baseline
    for (const [key, route] of this.routes.entries()) {
      if (route.isBaseline) {
        const props = route.toJSON();
        this.routes.set(key, new Route({ ...props, isBaseline: false }));
      }
    }
    const route = this.routes.get(routeId);
    if (!route) throw new Error(`Route not found: ${routeId}`);
    const updated = route.setAsBaseline();
    this.routes.set(routeId, updated);
    return updated;
  }

  async save(route: Route): Promise<Route> {
    this.routes.set(route.routeId, route);
    return route;
  }
}
