import { describe, expect, it } from "vitest";
import { parseSourceBody, SourceParseError } from "../src/services/parseSource";

const outcomes = [
  { index: 0, title: "Yes" },
  { index: 1, title: "No" },
];

describe("parseSourceBody", () => {
  it("parses outcomeIndex", () => {
    expect(parseSourceBody('{"outcomeIndex":0}', outcomes)).toEqual({ outcomeIndex: 0 });
  });

  it("parses winningOutcome by exact title", () => {
    expect(parseSourceBody('{"winningOutcome":"No"}', outcomes)).toEqual({
      outcomeIndex: 1,
    });
  });

  it("rejects unknown title", () => {
    expect(() => parseSourceBody('{"winningOutcome":"Maybe"}', outcomes)).toThrow(
      SourceParseError,
    );
  });

  it("rejects out of range index", () => {
    expect(() => parseSourceBody('{"outcomeIndex":9}', outcomes)).toThrow(SourceParseError);
  });
});
