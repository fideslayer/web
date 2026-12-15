import { describe, expect, it } from "vitest";
import { withSearch } from "./metadata-links";

describe("withSearch", () => {
  it("returns the href unchanged when the search is empty", () => {
    expect(withSearch("/systems/s1/runs/r1/report", "")).toBe(
      "/systems/s1/runs/r1/report",
    );
  });

  it("appends the search string when it is not empty", () => {
    expect(withSearch("/systems/s1/runs/r1/report", "sha=abc123")).toBe(
      "/systems/s1/runs/r1/report?sha=abc123",
    );
  });
});
