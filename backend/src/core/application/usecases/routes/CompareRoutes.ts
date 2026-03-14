import { RouteRepository } from '../../../ports/RouteRepository';
import { Route } from '../../../domain/entities/Route';
import { GhgIntensity } from '../../../domain/valueObjects/GhgIntensity';
import { getTargetForYear } from '../../../../shared/constants/fuelEUConstants';

export interface RouteComparison {
  routeId: string;
  vesselType: string;
  fuelType: string;
  year: number;
  ghgIntensity: number;
  isBaseline: boolean;
  percentDiff: number | null;
  compliant: boolean;
}

export interface ComparisonResult {
  baseline: RouteComparison | null;
  comparisons: RouteComparison[];
  target: number;
}

export class CompareRoutes {
  constructor(private readonly routeRepo: RouteRepository) {}

  async execute(): Promise<ComparisonResult> {
    const baseline = await this.routeRepo.findBaseline();
    const allRoutes = await this.routeRepo.findAll();

    const target = getTargetForYear(new Date().getFullYear());
    const targetIntensity = GhgIntensity.create(target);

    const toComparison = (route: typeof allRoutes[0], baselineGhg?: number): RouteComparison => {
      const intensity = GhgIntensity.create(route.ghgIntensity);
      const compliant = intensity.isCompliantWith(targetIntensity);

      let percentDiff: number | null = null;
      if (baselineGhg !== undefined && baselineGhg !== route.ghgIntensity) {
        const baselineIntensity = GhgIntensity.create(baselineGhg);
        percentDiff = intensity.percentDiffFrom(baselineIntensity);
      }

      return {
        routeId: route.routeId,
        vesselType: route.vesselType,
        fuelType: route.fuelType,
        year: route.year,
        ghgIntensity: route.ghgIntensity,
        isBaseline: route.isBaseline,
        percentDiff,
        compliant,
      };
    };

    const baselineComparison = baseline ? toComparison(baseline) : null;
    const comparisons = allRoutes
      .filter((r: Route) => !r.isBaseline)
      .map((r: Route) => toComparison(r, baseline?.ghgIntensity));

    return { baseline: baselineComparison, comparisons, target };
  }
}
