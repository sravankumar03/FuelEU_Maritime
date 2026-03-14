export type VesselType = 'Container' | 'BulkCarrier' | 'Tanker' | 'RoRo';
export type FuelType = 'HFO' | 'LNG' | 'MGO' | 'VLSFO' | 'Methanol' | 'Ammonia';

export interface RouteId {
  readonly value: string;
}

export interface ShipId {
  readonly value: string;
}
