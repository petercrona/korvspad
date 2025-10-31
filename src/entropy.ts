import { AttributeCount } from "./types";

export const entropy = (n: number, target: number[]) => {
  if (n === 0) {
    return 0;
  }

  return target
    .filter((x) => x > 0)
    .map((x) => (x / n) * Math.log2(x / n))
    .reduce((sum, x) => sum - x, 0);
};

/**
 * Compute the weighted average attribute entropy,
 *   weighted based on n and attribute value counts.
 * @param n number of rows in dataset, should equal sum of attributeValueCounts.
 *          Requested for performance reasons.
 */
export const attributeEntropy = (
  n: number,
  attributeValueCounts: AttributeCount[]
) =>
  attributeValueCounts
    .map((count) => [
      count.count,
      entropy(count.count, Object.values(count.targetCount)),
    ])
    .reduce((weightedAverage, [count, attributeValueEntropy]) => {
      return weightedAverage + (count / n) * attributeValueEntropy;
    }, 0);

export const splitInfo = (n: number, attributeValueCounts: AttributeCount[]) =>
  attributeValueCounts
    .map((count) => count.count)
    .reduce((weightedAverage, count) => {
      return weightedAverage - (count / n) * Math.log2(count / n);
    }, 0);
