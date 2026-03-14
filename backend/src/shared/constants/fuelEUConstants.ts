/**
 * FuelEU Maritime Constants
 * Based on EU Regulation 2023/1805 and Annex IV
 */

/** Target GHG Intensity for 2025 (2% below 91.16 gCO₂e/MJ) */
export const TARGET_INTENSITY_2025 = 89.3368;

/** Reference energy content for calculation (MJ per tonne of fuel) */
export const ENERGY_FACTOR_MJ_PER_TONNE = 41_000;

/** Baseline GHG intensity from Fossil Fuel Comparator (FFC) */
export const FFC_GHG_INTENSITY = 91.16;

/** Annual reduction targets by year */
export const ANNUAL_TARGETS: Record<number, number> = {
  2025: 89.3368,  // -2%
  2030: 80.2208,  // -6% (approximate, pending final regulation)
  2035: 69.4816,  // -14.5%
  2040: 55.8080,  // -31%
  2045: 36.4640,  // -62%
  2050: 9.116,    // -80%
};

export function getTargetForYear(year: number): number {
  return ANNUAL_TARGETS[year] ?? TARGET_INTENSITY_2025;
}
