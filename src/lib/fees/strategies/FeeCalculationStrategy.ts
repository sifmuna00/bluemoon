export interface FeeContext {
  areaM2: number;
  unitPrice: number;
  [key: string]: number;
}

export interface FeeCalculationStrategy {
  readonly code: string;
  calculate(ctx: FeeContext): number;
}
