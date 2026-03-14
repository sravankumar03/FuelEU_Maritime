export class ComplianceBalance {
  private constructor(public readonly value: number) {}

  static create(value: number): ComplianceBalance {
    return new ComplianceBalance(value);
  }

  /**
   * CB = (Target − Actual) × Energy in scope (MJ)
   * Positive = Surplus, Negative = Deficit
   */
  static compute(
    targetIntensity: number,
    actualIntensity: number,
    energyInScope: number
  ): ComplianceBalance {
    const cb = (targetIntensity - actualIntensity) * energyInScope;
    return new ComplianceBalance(cb);
  }

  isSurplus(): boolean {
    return this.value > 0;
  }

  isDeficit(): boolean {
    return this.value < 0;
  }

  add(other: ComplianceBalance): ComplianceBalance {
    return new ComplianceBalance(this.value + other.value);
  }

  subtract(amount: number): ComplianceBalance {
    return new ComplianceBalance(this.value - amount);
  }

  toString(): string {
    const sign = this.value >= 0 ? '+' : '';
    return `${sign}${this.value.toFixed(2)} gCO₂eq`;
  }
}
