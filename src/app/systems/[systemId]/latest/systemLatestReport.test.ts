import { describe, expect, it } from "vitest";
import type { SystemReport } from "../../../../apiTypes";
import { latestSystemReport } from "./systemLatestReport";

function report(id: string, updatedAt: string): SystemReport {
  return {
    id,
    system_id: "storefront",
    name: id,
    description: null,
    template: {},
    created_at: "2026-08-01T00:00:00Z",
    updated_at: updatedAt,
  };
}

describe("latestSystemReport", () => {
  it("returns the most recently updated Report", () => {
    expect(
      latestSystemReport([
        report("older", "2026-08-20T10:00:00Z"),
        report("latest", "2026-08-22T10:00:00Z"),
        report("middle", "2026-08-21T10:00:00Z"),
      ])?.id,
    ).toBe("latest");
  });

  it("returns no summary when the System has no Reports", () => {
    expect(latestSystemReport([])).toBeUndefined();
  });
});
