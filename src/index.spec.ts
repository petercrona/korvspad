import { describe, it, expect } from "vitest";
import { classify, train } from ".";

describe("decision tree classifier", () => {
  it("correctly predicts when one-to-one", () => {
    const model = train(1, 1, [
      ["1", "a"],
      ["2", "b"],
      ["3", "c"],
    ]);

    expect(classify(model, ["1"])).toBe("a");
    expect(classify(model, ["2"])).toBe("b");
    expect(classify(model, ["3"])).toBe("c");
  });

  it("correctly picks most common for attribute", () => {
    const model = train(1, 1, [
      ["1", "a"],
      ["1", "a"],
      ["1", "b"],
    ]);

    expect(classify(model, ["1"])).toBe("a");
  });
  it("pure target at root -> single leaf regardless of features", () => {
    const model = train(1, 1, [
      ["x", "spam"],
      ["y", "spam"],
      ["z", "spam"],
    ]);

    expect(classify(model, ["x"])).toBe("spam");
    expect(classify(model, ["anything"])).toBe("spam");
  });

  it("minSamplesSplit prevents splitting when n < minSamplesSplit", () => {
    const model = train(1, 5, [
      ["a", "yes"],
      ["b", "no"],
      ["b", "no"],
    ]);

    expect(classify(model, ["a"])).toBe("no");
    expect(classify(model, ["b"])).toBe("no");
  });

  it("splitInfo === 0 attribute (only one value) -> no split; majority label", () => {
    const model = train(1, 1, [
      ["A", "yes"],
      ["A", "yes"],
      ["A", "no"],
    ]);

    expect(classify(model, ["A"])).toBe("yes");
  });

  it("minSamplesLeaf: rejects attribute that would create too-small branch", () => {
    const model = train(2, 1, [
      ["A", "x"],
      ["B", "y"],
      ["B", "y"],
    ]);

    expect(classify(model, ["A"])).toBe("y");
    expect(classify(model, ["B"])).toBe("y");
  });

  it("multi-level split on a classic small dataset (sunny/rain/overcast)", () => {
    const model = train(1, 1, [
      ["sunny", "hot", "beach"],
      ["sunny", "mild", "hike"],
      ["sunny", "cool", "hike"],
      ["rain", "cool", "movie"],
      ["rain", "mild", "movie"],
      ["rain", "hot", "hike"],
      ["overcast", "mild", "beach"],
      ["overcast", "hot", "beach"],
    ]);

    expect(classify(model, ["sunny", "hot"])).toBe("beach");
    expect(classify(model, ["sunny", "mild"])).toBe("hike");
    expect(classify(model, ["sunny", "cool"])).toBe("hike");
    expect(classify(model, ["rain", "cool"])).toBe("movie");
    expect(classify(model, ["rain", "mild"])).toBe("movie");
    expect(classify(model, ["rain", "hot"])).toBe("hike");
    expect(classify(model, ["overcast", "mild"])).toBe("beach");
    expect(classify(model, ["overcast", "hot"])).toBe("beach");
  });

  it("deeper dataset (weather, temp, humidity, wind) is classified correctly", () => {
    const model = train(1, 1, [
      ["sunny", "hot", "high", "weak", "beach"],
      ["sunny", "hot", "high", "strong", "movie"],
      ["sunny", "hot", "normal", "weak", "beach"],
      ["sunny", "mild", "high", "weak", "hike"],
      ["sunny", "mild", "normal", "strong", "beach"],
      ["sunny", "cool", "normal", "weak", "hike"],
      ["rain", "cool", "high", "weak", "movie"],
      ["rain", "cool", "normal", "weak", "hike"],
      ["rain", "mild", "high", "strong", "movie"],
      ["rain", "hot", "normal", "strong", "movie"],
      ["rain", "mild", "normal", "weak", "hike"],
      ["rain", "hot", "high", "weak", "movie"],
      ["overcast", "hot", "high", "weak", "beach"],
      ["overcast", "hot", "normal", "strong", "beach"],
      ["overcast", "mild", "high", "weak", "hike"],
      ["overcast", "mild", "normal", "weak", "beach"],
      ["overcast", "cool", "high", "strong", "hike"],
      ["overcast", "cool", "normal", "weak", "beach"],
    ]);

    expect(classify(model, ["sunny", "hot", "high", "weak"])).toBe("beach");
    expect(classify(model, ["sunny", "hot", "high", "strong"])).toBe("movie");
    expect(classify(model, ["sunny", "mild", "normal", "strong"])).toBe(
      "beach"
    );
    expect(classify(model, ["rain", "cool", "normal", "weak"])).toBe("hike");
    expect(classify(model, ["rain", "mild", "high", "strong"])).toBe("movie");
    expect(classify(model, ["overcast", "cool", "normal", "weak"])).toBe(
      "beach"
    );
    expect(classify(model, ["overcast", "cool", "high", "strong"])).toBe(
      "hike"
    );
  });

  it("no-gain scenario -> leaf of first mentioned label", () => {
    const model = train(1, 1, [
      ["A", "yes"],
      ["A", "no"],
      ["B", "yes"],
      ["B", "no"],
      ["C", "yes"],
      ["C", "no"],
    ]);

    expect(classify(model, ["A"])).toBe("yes");
    expect(classify(model, ["B"])).toBe("yes");
    expect(classify(model, ["C"])).toBe("yes");
  });

  it("tie on majority at root -> picks first mentioned target", () => {
    const model = train(10, 10, [
      ["X", "yes"],
      ["Y", "no"],
      ["Z", "yes"],
      ["W", "no"],
    ]);

    expect(classify(model, ["X"])).toBe("yes");
  });

  it("intermediate node becomes leaf when child cannot be split further due to minSamplesLeaf", () => {
    const model = train(2, 1, [
      ["red", "S", "A"],
      ["red", "S", "A"],
      ["red", "L", "B"],
      ["blue", "S", "B"],
      ["blue", "L", "B"],
    ]);

    expect(classify(model, ["red", "S"])).toBe("A");
    expect(classify(model, ["blue", "L"])).toBe("B");
    expect(classify(model, ["red", "L"])).toBe("A");
    expect(classify(model, ["blue", "S"])).toBe("B");
  });

  it("handles many attributes but only some are informative", () => {
    const model = train(1, 1, [
      ["n1a", "n2a", "A1", "T1"],
      ["n1b", "n2b", "A1", "T1"],
      ["n1c", "n2c", "A2", "T2"],
      ["n1d", "n2d", "A2", "T2"],
      ["n1e", "n2e", "A1", "T1"],
    ]);

    expect(classify(model, ["n1x", "n2y", "A1"])).toBe("T1");
    expect(classify(model, ["n1x", "n2y", "A2"])).toBe("T2");
  });
});
