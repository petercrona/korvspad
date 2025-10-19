type Attribute = number;
type AttributeValue = string;
type OutcomeValue = string;

interface Tree {
  [key: Attribute]: Tree;
}

type Result =
  | {
      explanatoryPower: number;
      children: Tree;
    }
  | {};

type AttributeData = Record<
  Attribute,
  {
    outcome: Record<AttributeValue, Record<OutcomeValue, number>>;
    counts: Record<AttributeValue, number>;
  }
>;

type SubResult = {
  outcomeCounts: Record<OutcomeValue, number>;
  attributeData: AttributeData;
};

export const generateDecisionTree = (
  data: string[][],
  rootEntropy = 0
): Result => {
  const n = data.length;

  const subresult = data.reduce(
    (res, row) => {
      const attrs = row.slice(0, -1);
      const value = row[row.length - 1];

      attrs.reduce((rowRes, attr, i) => {
        rowRes[i] = rowRes[i] || { outcome: {}, counts: {} };
        rowRes[i].counts[attr] = (rowRes[i].counts[attr] || 0) + 1;
        rowRes[i].outcome[attr] = rowRes[i].outcome[attr] || {};
        rowRes[i].outcome[attr][value] =
          (rowRes[i].outcome[attr][value] || 0) + 1;

        return rowRes;
      }, res.attributeData as AttributeData);

      res.outcomeCounts[value] = (res.outcomeCounts[value] || 0) + 1;

      return res;
    },
    { outcomeCounts: {}, attributeData: {} } as SubResult
  );

  const res = Object.values(subresult.attributeData).map((attrData) => {
    const attributeValEntropies = Object.entries(attrData.outcome).flatMap(
      ([attrValue, outcomes]) => {
        const countAttributeValue = attrData.counts[attrValue];
        return (
          (countAttributeValue / n) *
          -1 *
          Object.values(outcomes).reduce((sum, outcomeCount) => {
            const ratio = outcomeCount / countAttributeValue;
            return sum + ratio * Math.log2(ratio);
          }, 0)
        );
      }
    );

    return attributeValEntropies.reduce((sum, x) => sum + x, 0);
  });

  const minEntropy = Math.min(...res);
  const maxEntropy = Math.max(...res);
  const selectedAttribute = res.indexOf(minEntropy);

  const grouped = data.reduce((res, row) => {
    if (!res[row[selectedAttribute]]) {
      res[row[selectedAttribute]] = [];
    }
    res[row[selectedAttribute]].push(row);

    return res;
  }, {} as Record<AttributeValue, string[][]>);

  const targetEntropy = -Object.values(subresult.outcomeCounts).reduce(
    (sum, count) => {
      const ratio = count / n;
      return sum + ratio * Math.log2(ratio);
    },
    0
  );

  const explanatoryPower = (targetEntropy - minEntropy) / targetEntropy;
  rootEntropy = rootEntropy || targetEntropy;
  const explainedNow = 1 - minEntropy / rootEntropy;

  if (minEntropy === maxEntropy) {
    return {}; // we already reached a leaf
  } else if (minEntropy === 0) {
    // we already reached a leaf with the selected attribute
    return { [selectedAttribute]: { explanatoryPower, children: {} } };
  } else {
    return {
      [selectedAttribute]: {
        explanatoryPower: explainedNow,
        children: Object.fromEntries(
          Object.entries(grouped).map(([attrValue, rows]) => [
            attrValue,
            generateDecisionTree(rows, rootEntropy),
          ])
        ),
      },
    };
  }
};
