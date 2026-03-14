import { VesselType, FuelType } from '../types/DomainTypes';

export interface RouteProps {
  id: string;
  routeId: string;
  vesselType: VesselType;
  fuelType: FuelType;
  year: number;
  ghgIntensity: number;
  fuelConsumption: number; // tonnes
  distance: number; // km
  totalEmissions: number; // tonnes CO2e
  isBaseline: boolean;
  createdAt: Date;
}

export class Route {
  constructor(private readonly props: RouteProps) {}

  get id(): string { return this.props.id; }
  get routeId(): string { return this.props.routeId; }
  get vesselType(): VesselType { return this.props.vesselType; }
  get fuelType(): FuelType { return this.props.fuelType; }
  get year(): number { return this.props.year; }
  get ghgIntensity(): number { return this.props.ghgIntensity; }
  get fuelConsumption(): number { return this.props.fuelConsumption; }
  get distance(): number { return this.props.distance; }
  get totalEmissions(): number { return this.props.totalEmissions; }
  get isBaseline(): boolean { return this.props.isBaseline; }
  get createdAt(): Date { return this.props.createdAt; }

  energyInScope(energyFactor = 41000): number {
    return this.props.fuelConsumption * energyFactor;
  }

  setAsBaseline(): Route {
    return new Route({ ...this.props, isBaseline: true });
  }

  toJSON(): RouteProps {
    return { ...this.props };
  }
}
