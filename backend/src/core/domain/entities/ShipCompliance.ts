export interface ShipComplianceProps {
  id: string;
  shipId: string;
  year: number;
  cbGco2eq: number;
  computedAt: Date;
}

export class ShipCompliance {
  constructor(private readonly props: ShipComplianceProps) {}

  get id(): string { return this.props.id; }
  get shipId(): string { return this.props.shipId; }
  get year(): number { return this.props.year; }
  get cbGco2eq(): number { return this.props.cbGco2eq; }
  get computedAt(): Date { return this.props.computedAt; }

  isSurplus(): boolean { return this.props.cbGco2eq > 0; }
  isDeficit(): boolean { return this.props.cbGco2eq < 0; }

  toJSON(): ShipComplianceProps {
    return { ...this.props };
  }
}
