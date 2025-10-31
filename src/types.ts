export type Data = string[][];
export type AttributeValue = string;
export type AttributeId = number;
export type Target = string;
export type TargetCount = Record<Target, number>;
export type AttributeCount = { targetCount: TargetCount; count: number };
export type Counts = Record<AttributeValue, AttributeCount>[];
export type GainRatio = number;

export type DecisionTree =
  | {
      attribute: AttributeId;
      children: Record<AttributeValue, DecisionTree>;
    }
  | { label: AttributeValue };
