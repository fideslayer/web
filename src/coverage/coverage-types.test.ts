import { describe, expect, it } from "vitest";
import { summarizeCoverage } from "./coverage-types";
import { AUTH_SERVICE_263 } from "../stories/coverageData";

describe("summarizeCoverage", () => {
  it("is No-Go when an area was never checked", () => {
    const summary = summarizeCoverage(AUTH_SERVICE_263);
    expect(summary).toMatchObject({ state: "no-go", total: 4, notChecked: 2 });
  });
  it("is Go when every area is checked or not applicable", () => {
    const items = AUTH_SERVICE_263.map((item) => ({
      ...item,
      status: "checked" as const,
    }));
    expect(summarizeCoverage(items).state).toBe("go");
  });
  it("is No-Go with no areas, because nothing was planned", () => {
    expect(summarizeCoverage([]).state).toBe("no-go");
  });
});
