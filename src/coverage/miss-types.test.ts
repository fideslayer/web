import { describe, expect, it } from "vitest";
import { parsePrNumber } from "./miss-types";

describe("parsePrNumber", () => {
  it("accepts empty, plain and hash-prefixed numbers", () => {
    expect(parsePrNumber("")).toBeNull();
    expect(parsePrNumber(" #263 ")).toBe(263);
  });
  it("rejects anything else", () => {
    for (const bad of ["0", "-1", "12a", "1.5"])
      expect(parsePrNumber(bad)).toBe("invalid");
  });
});
