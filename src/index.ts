import { computeCounts, getMostCommonTarget } from "./counter";
import { attributeEntropy, entropy, splitInfo } from "./entropy";
import { AttributeValue, Data, DecisionTree, Target } from "./types";
import { groupByAttribute, satisfiesMinSamplesLeaf } from "./util";

/**
 * Builds a decision tree which can be used with "classify".
 * @param data Each row is a sample, last column is target variable.
 */
export const train = (
  minSamplesLeaf: number,
  minSamplesSplit: number,
  data: Data
): DecisionTree => {
  const n = data.length;

  const counts = computeCounts(data);

  if (n < minSamplesSplit) {
    return { label: getMostCommonTarget(counts) };
  }

  const targetEntropy = entropy(
    n,
    Object.values(counts.at(-1)!).map(({ count }) => count)
  );

  if (targetEntropy === 0) {
    return { label: getMostCommonTarget(counts) };
  }

  const gainRatios = counts
    .slice(0, -1)
    .map((xs) => Object.values(xs))
    .map((attributeCounts) => ({
      eligible: satisfiesMinSamplesLeaf(minSamplesLeaf, attributeCounts),
      entropy: attributeEntropy(n, attributeCounts),
      splitInfo: splitInfo(n, attributeCounts),
    }))
    .map((entropyAndMeta) => {
      if (!entropyAndMeta.eligible || entropyAndMeta.splitInfo === 0) {
        return Number.MIN_SAFE_INTEGER;
      }

      const gain = Math.max(0, targetEntropy - entropyAndMeta.entropy);
      return gain / entropyAndMeta.splitInfo;
    });

  const bestAttribute = gainRatios.indexOf(Math.max(...gainRatios));

  if (gainRatios[bestAttribute] <= 0) {
    return { label: getMostCommonTarget(counts) };
  } else {
    return {
      attribute: bestAttribute,
      children: Object.fromEntries(
        groupByAttribute(bestAttribute, data).map(
          ([attrVal, rows]) =>
            [attrVal, train(minSamplesLeaf, minSamplesSplit, rows)] as [
              AttributeValue,
              DecisionTree
            ]
        )
      ),
    };
  }
};

export const classify = (tree: DecisionTree, row: Data[0]): Target => {
  if ("label" in tree) {
    return tree.label;
  }

  const attrValue = row[tree.attribute];
  const child = tree.children[attrValue];

  if (child === undefined) {
    throw new Error(`No child for attribute value ${attrValue}`);
  }

  return classify(child, row);
};
