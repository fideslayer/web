import { describe, expect, it } from "vitest";
import type { ImmutableVersionRecord } from "../../../apiTypes";
import {
  formatReportVersionTimestamp,
  sortReportVersions,
} from "./report-version-history";

describe("report version history", () => {
  it("orders immutable versions from newest sequence to oldest", () => {
    const versions: ImmutableVersionRecord[] = [
      {
        created_at: "2026-08-30T08:00:00Z",
        data: {},
        entity_id: "report-1",
        entity_type: "report",
        id: "version-1",
        version: 1,
      },
      {
        created_at: "2026-08-30T10:00:00Z",
        data: {},
        entity_id: "report-1",
        entity_type: "report",
        id: "version-3",
        version: 3,
      },
      {
        created_at: "2026-08-30T09:00:00Z",
        data: {},
        entity_id: "report-1",
        entity_type: "report",
        id: "version-2",
        version: 2,
      },
    ];

    expect(
      sortReportVersions(versions).map((version) => version.version),
    ).toEqual([3, 2, 1]);
    expect(versions.map((version) => version.version)).toEqual([1, 3, 2]);
  });

  it("keeps an unparseable Registry timestamp visible", () => {
    expect(formatReportVersionTimestamp("not-a-timestamp", "en")).toBe(
      "not-a-timestamp",
    );
  });
});
