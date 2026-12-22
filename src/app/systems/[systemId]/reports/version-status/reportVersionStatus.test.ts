import { describe, expect, it } from "vitest";

import type { ImmutableVersionRecord } from "../../../../../apiTypes";

import { latestReportVersion } from "./reportVersionStatus";

function reportVersion(id: string, version: number): ImmutableVersionRecord {
  return {
    created_at: "2026-08-30T00:00:00.000Z",
    data: {},
    entity_id: "report-checkout",
    entity_type: "report",
    id,
    version,
  };
}

describe("latestReportVersion", () => {
  it("selects the highest immutable Report version regardless of API order", () => {
    expect(
      latestReportVersion([
        reportVersion("version-1", 1),
        reportVersion("version-3", 3),
        reportVersion("version-2", 2),
      ]),
    ).toMatchObject({ id: "version-3", version: 3 });
  });

  it("returns null when a Report has no immutable versions", () => {
    expect(latestReportVersion([])).toBeNull();
  });
});
