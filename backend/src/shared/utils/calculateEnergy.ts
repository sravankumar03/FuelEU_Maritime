import { ENERGY_FACTOR_MJ_PER_TONNE } from '../constants/fuelEUConstants';

export function calculateEnergy(fuelConsumptionTonnes: number, energyFactor = ENERGY_FACTOR_MJ_PER_TONNE): number {
  return fuelConsumptionTonnes * energyFactor;
}

export function calculatePercentDiff(baseline: number, comparison: number): number {
  if (baseline === 0) throw new Error('Baseline cannot be zero');
  return ((comparison / baseline) - 1) * 100;
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}
