import { describe, expect, it } from "vitest";
import type { ImmutableVersionRecord } from "../../../apiTypes";
import {
  formatFlowVersionTimestamp,
  sortFlowVersions,
} from "./flow-version-history";

describe("Flow version history", () => {
  it("shows the newest immutable version first", () => {
    const versions: ImmutableVersionRecord[] = [
      {
        created_at: "2026-09-13T12:00:00Z",
        data: {},
        entity_id: "flow-1",
        entity_type: "flow",
        id: "version-1",
        version: 1,
      },
      {
        created_at: "2026-09-14T12:00:00Z",
        data: {},
        entity_id: "flow-1",
        entity_type: "flow",
        id: "version-2",
        version: 2,
      },
    ];

    expect(
      sortFlowVersions(versions).map((version) => version.version),
    ).toEqual([2, 1]);
  });

  it("keeps an invalid Registry timestamp readable", () => {
    expect(formatFlowVersionTimestamp("not-a-timestamp")).toBe(
      "not-a-timestamp",
    );
  });
});
