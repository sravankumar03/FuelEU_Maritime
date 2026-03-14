import { ComplianceRepository } from '../../../ports/ComplianceRepository';
import { RouteRepository } from '../../../ports/RouteRepository';
import { ComplianceBalance } from '../../../domain/valueObjects/ComplianceBalance';
import { ShipCompliance } from '../../../domain/entities/ShipCompliance';
import { calculateEnergy, generateId } from '../../../../shared/utils/calculateEnergy';
import { getTargetForYear } from '../../../../shared/constants/fuelEUConstants';

export interface ComputeCBInput {
  shipId: string;
  year: number;
}

export interface ComputeCBOutput {
  shipId: string;
  year: number;
  cbGco2eq: number;
  isSurplus: boolean;
  targetIntensity: number;
  actualIntensity: number;
  energyInScope: number;
}

export class ComputeComplianceBalance {
  constructor(
    private readonly complianceRepo: ComplianceRepository,
    private readonly routeRepo: RouteRepository
  ) {}

  async execute(input: ComputeCBInput): Promise<ComputeCBOutput> {
    const { shipId, year } = input;

    // For the assignment, shipId maps to routeId (routes represent ship voyages)
    const route = await this.routeRepo.findByRouteId(shipId);
    if (!route) throw new Error(`No route data found for ship: ${shipId}`);

    const targetIntensity = getTargetForYear(year);
    const energyInScope = calculateEnergy(route.fuelConsumption);
    const cb = ComplianceBalance.compute(targetIntensity, route.ghgIntensity, energyInScope);

    const compliance = new ShipCompliance({
      id: generateId(),
      shipId,
      year,
      cbGco2eq: cb.value,
      computedAt: new Date(),
    });

    await this.complianceRepo.upsert(compliance);

    return {
      shipId,
      year,
      cbGco2eq: cb.value,
      isSurplus: cb.isSurplus(),
      targetIntensity,
      actualIntensity: route.ghgIntensity,
      energyInScope,
    };
  }
}
