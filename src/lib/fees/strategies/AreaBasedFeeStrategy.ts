import type { FeeCalculationStrategy, FeeContext } from "./FeeCalculationStrategy";

export class AreaBasedFeeStrategy implements FeeCalculationStrategy {
  readonly code = "BAT_BUOC_DIEN_TICH";

  calculate(ctx: FeeContext): number {
    return Math.round(ctx.areaM2 * ctx.unitPrice);
  }
}
