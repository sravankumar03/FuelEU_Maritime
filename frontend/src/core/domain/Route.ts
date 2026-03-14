export type VesselType = 'Container' | 'BulkCarrier' | 'Tanker' | 'RoRo';
export type FuelType = 'HFO' | 'LNG' | 'MGO' | 'VLSFO' | 'Methanol' | 'Ammonia';

export interface Route {
  id: string;
  routeId: string;
  vesselType: VesselType;
  fuelType: FuelType;
  year: number;
  ghgIntensity: number;
  fuelConsumption: number;
  distance: number;
  totalEmissions: number;
  isBaseline: boolean;
  createdAt: string;
}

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

export interface ComplianceBalance {
  shipId: string;
  year: number;
  cbGco2eq: number;
  isSurplus: boolean;
  targetIntensity: number;
  actualIntensity: number;
  energyInScope: number;
}

export interface AdjustedCB {
  shipId: string;
  year: number;
  cbGco2eq: number;
  bankedAmount: number;
  adjustedCb: number;
}

export interface BankRecord {
  id: string;
  shipId: string;
  year: number;
  amountGco2eq: number;
  appliedGco2eq: number;
  createdAt: string;
}

export interface PoolMember {
  shipId: string;
  cbBefore: number;
  cbAfter: number;
}

export interface Pool {
  poolId: string;
  year: number;
  members: PoolMember[];
  totalCbBefore: number;
  totalCbAfter: number;
  valid: boolean;
}
