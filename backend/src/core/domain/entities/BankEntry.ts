export interface BankEntryProps {
  id: string;
  shipId: string;
  year: number;
  amountGco2eq: number;
  appliedGco2eq: number;
  createdAt: Date;
}

export class BankEntry {
  constructor(private readonly props: BankEntryProps) {}

  get id(): string { return this.props.id; }
  get shipId(): string { return this.props.shipId; }
  get year(): number { return this.props.year; }
  get amountGco2eq(): number { return this.props.amountGco2eq; }
  get appliedGco2eq(): number { return this.props.appliedGco2eq; }
  get createdAt(): Date { return this.props.createdAt; }

  availableBalance(): number {
    return this.props.amountGco2eq - this.props.appliedGco2eq;
  }

  applyAmount(amount: number): BankEntry {
    const newApplied = this.props.appliedGco2eq + amount;
    if (newApplied > this.props.amountGco2eq) {
      throw new Error(`Cannot apply ${amount}. Only ${this.availableBalance()} available.`);
    }
    return new BankEntry({ ...this.props, appliedGco2eq: newApplied });
  }

  toJSON(): BankEntryProps {
    return { ...this.props };
  }
}
