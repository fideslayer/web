import { describe, expect, it } from "vitest";
import { withSearch } from "./report-links";

describe("withSearch", () => {
  it("keeps the query string on the target path", () => {
    expect(withSearch("/systems/s/runs/r/report", "sha=abc1234")).toBe(
      "/systems/s/runs/r/report?sha=abc1234",
    );
  });

  it("returns the bare path when there is no query string", () => {
    expect(withSearch("/systems/s/runs/r/verdict", "")).toBe(
      "/systems/s/runs/r/verdict",
    );
  });
});
