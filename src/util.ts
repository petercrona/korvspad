import { AttributeCount, AttributeId, AttributeValue, Data } from "./types";

export const range = (n: number) => [...Array(n).keys()];

export const satisfiesMinSamplesLeaf = (
  minSamplesLeaf: number,
  attributeValueCounts: AttributeCount[]
) => attributeValueCounts.every(({ count }) => count >= minSamplesLeaf);

export const groupByAttribute = (
  attributeIndex: AttributeId,
  data: Data
): [AttributeValue, Data][] => {
  return Object.entries(
    data.reduce((groups, row) => {
      const attrValue = row[attributeIndex];
      groups[attrValue] = groups[attrValue] || [];
      groups[attrValue].push(row);
      return groups;
    }, {} as Record<AttributeValue, Data>)
  );
};
