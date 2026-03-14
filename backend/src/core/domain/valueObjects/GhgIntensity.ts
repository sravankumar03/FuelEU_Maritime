export class GhgIntensity {
  private constructor(public readonly value: number) {}

  static create(value: number): GhgIntensity {
    if (value < 0) throw new Error(`GHG intensity cannot be negative: ${value}`);
    return new GhgIntensity(value);
  }

  isCompliantWith(target: GhgIntensity): boolean {
    return this.value <= target.value;
  }

  percentDiffFrom(baseline: GhgIntensity): number {
    if (baseline.value === 0) throw new Error('Baseline intensity cannot be zero');
    return ((this.value / baseline.value) - 1) * 100;
  }

  toString(): string {
    return `${this.value.toFixed(4)} gCO₂e/MJ`;
  }
}
