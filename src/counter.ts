/**
 * Counts occurrences of attribute-target pairs in the dataset.
 */

import { AttributeValue, Target, Counts, Data } from "./types";
import { range } from "./util";

const countAttribute = (xs: [AttributeValue, Target][]): Counts[0] => {
  return xs.reduce((res, [attr, target]) => {
    res[attr] = res[attr] || { count: 0, targetCount: {} };
    res[attr].count += 1;
    res[attr].targetCount[target] = (res[attr].targetCount[target] || 0) + 1;
    return res;
  }, {} as Counts[0]);
};

const getTarget = (row: Data[0]) => row[row.length - 1];

export const computeCounts = (data: Data): Counts => {
  return range(data[0].length)
    .map((colIndex) =>
      data.map(
        (row) => [row[colIndex], getTarget(row)] as [AttributeValue, Target]
      )
    )
    .map(countAttribute);
};

export const getMostCommonTarget = (counts: Counts) => {
  const classCounts = counts
    .flatMap((xs) =>
      Object.values(xs).flatMap((x) => Object.entries(x.targetCount))
    )
    .reduce((res, [target, count]) => {
      res[target] = (res[target] || 0) + count;
      return res;
    }, {} as Record<Target, number>);

  const entries = Object.entries(classCounts);
  entries.sort((a, b) => b[1] - a[1]);
  return entries[0][0];
};
