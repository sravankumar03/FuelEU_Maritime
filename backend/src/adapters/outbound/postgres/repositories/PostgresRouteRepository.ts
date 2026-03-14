import { PrismaClient } from '@prisma/client';
import { RouteRepository, RouteFilters } from '../../../../core/ports/RouteRepository';
import { Route, RouteProps } from '../../../../core/domain/entities/Route';
import { VesselType, FuelType } from '../../../../core/domain/types/DomainTypes';

function toEntity(r: {
  id: string; route_id: string; vessel_type: string; fuel_type: string;
  year: number; ghg_intensity: number; fuel_consumption: number;
  distance: number; total_emissions: number; is_baseline: boolean; created_at: Date;
}): Route {
  return new Route({
    id: r.id,
    routeId: r.route_id,
    vesselType: r.vessel_type as VesselType,
    fuelType: r.fuel_type as FuelType,
    year: r.year,
    ghgIntensity: r.ghg_intensity,
    fuelConsumption: r.fuel_consumption,
    distance: r.distance,
    totalEmissions: r.total_emissions,
    isBaseline: r.is_baseline,
    createdAt: r.created_at,
  } as RouteProps);
}

export class PostgresRouteRepository implements RouteRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findAll(filters?: RouteFilters): Promise<Route[]> {
    const rows = await this.prisma.routes.findMany({
      where: {
        ...(filters?.vesselType && { vessel_type: filters.vesselType }),
        ...(filters?.fuelType && { fuel_type: filters.fuelType }),
        ...(filters?.year && { year: filters.year }),
      },
      orderBy: { route_id: 'asc' },
    });
    return rows.map(toEntity);
  }

  async findById(id: string): Promise<Route | null> {
    const r = await this.prisma.routes.findUnique({ where: { id } });
    return r ? toEntity(r) : null;
  }

  async findByRouteId(routeId: string): Promise<Route | null> {
    const r = await this.prisma.routes.findUnique({ where: { route_id: routeId } });
    return r ? toEntity(r) : null;
  }

  async findBaseline(): Promise<Route | null> {
    const r = await this.prisma.routes.findFirst({ where: { is_baseline: true } });
    return r ? toEntity(r) : null;
  }

  async setBaseline(routeId: string): Promise<Route> {
    await this.prisma.$transaction([
      this.prisma.routes.updateMany({ where: { is_baseline: true }, data: { is_baseline: false } }),
      this.prisma.routes.update({ where: { route_id: routeId }, data: { is_baseline: true } }),
    ]);
    const updated = await this.prisma.routes.findUnique({ where: { route_id: routeId } });
    if (!updated) throw new Error(`Route not found: ${routeId}`);
    return toEntity(updated);
  }

  async save(route: Route): Promise<Route> {
    const props = route.toJSON();
    const r = await this.prisma.routes.upsert({
      where: { route_id: props.routeId },
      update: {
        vessel_type: props.vesselType, fuel_type: props.fuelType, year: props.year,
        ghg_intensity: props.ghgIntensity, fuel_consumption: props.fuelConsumption,
        distance: props.distance, total_emissions: props.totalEmissions, is_baseline: props.isBaseline,
      },
      create: {
        route_id: props.routeId, vessel_type: props.vesselType, fuel_type: props.fuelType,
        year: props.year, ghg_intensity: props.ghgIntensity, fuel_consumption: props.fuelConsumption,
        distance: props.distance, total_emissions: props.totalEmissions, is_baseline: props.isBaseline,
      },
    });
    return toEntity(r);
  }
}
