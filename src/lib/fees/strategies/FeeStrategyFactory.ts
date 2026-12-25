import { AreaBasedFeeStrategy } from "./AreaBasedFeeStrategy";
import type { FeeCalculationStrategy } from "./FeeCalculationStrategy";

export class FeeStrategyFactory {
  static getStrategy(_feeType: { ma: string; loai: string }): FeeCalculationStrategy {
    return new AreaBasedFeeStrategy();
  }
}
