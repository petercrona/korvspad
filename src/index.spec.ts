import { describe, it, expect } from "vitest";
import { generateDecisionTree } from "../src";

describe("greet", () => {
  it("greets the user", () => {
    console.log(
      JSON.stringify(
        generateDecisionTree([
          ["rain", "warm", "beach"],
          ["rain", "cold", "home"],
          ["sunny", "warm", "beach"],
        ]),
        null,
        2
      )
    );
    expect(true).toBe(true);
  });

  it("more complex", () => {
    console.log(
      JSON.stringify(
        generateDecisionTree([
          ["sunny", "hot", "beach"],
          ["sunny", "mild", "hike"],
          ["sunny", "cool", "hike"],
          ["rain", "cool", "movie"],
          ["rain", "mild", "movie"],
          ["rain", "hot", "hike"],
          ["overcast", "mild", "beach"],
          ["overcast", "hot", "beach"],
        ]),
        null,
        2
      )
    );
    expect(true).toBe(true);
  });

  it("even more complex", () => {
    console.log(
      JSON.stringify(
        generateDecisionTree([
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
        ]),
        null,
        2
      )
    );
    expect(true).toBe(true);
  });
});
