export interface PoolMemberProps {
  poolId: string;
  shipId: string;
  cbBefore: number;
  cbAfter: number;
}

export class PoolMember {
  constructor(private readonly props: PoolMemberProps) {}

  get poolId(): string { return this.props.poolId; }
  get shipId(): string { return this.props.shipId; }
  get cbBefore(): number { return this.props.cbBefore; }
  get cbAfter(): number { return this.props.cbAfter; }

  toJSON(): PoolMemberProps {
    return { ...this.props };
  }
}

export interface PoolProps {
  id: string;
  year: number;
  members: PoolMember[];
  createdAt: Date;
}

export class Pool {
  constructor(private readonly props: PoolProps) {}

  get id(): string { return this.props.id; }
  get year(): number { return this.props.year; }
  get members(): PoolMember[] { return this.props.members; }
  get createdAt(): Date { return this.props.createdAt; }

  totalCbBefore(): number {
    return this.props.members.reduce((sum, m) => sum + m.cbBefore, 0);
  }

  totalCbAfter(): number {
    return this.props.members.reduce((sum, m) => sum + m.cbAfter, 0);
  }

  isValid(): boolean {
    return this.totalCbAfter() >= 0;
  }

  toJSON(): PoolProps {
    return { ...this.props };
  }
}
