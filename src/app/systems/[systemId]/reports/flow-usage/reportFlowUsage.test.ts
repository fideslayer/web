import { describe, expect, it } from "vitest";

import type { Flow } from "../../../../../apiTypes";

import { flowsUsingReport } from "./reportFlowUsage";

const flow = (id: string, reportIds: string[]): Flow => ({
  created_at: "2026-08-30T00:00:00.000Z",
  id,
  name: id,
  report_ids: reportIds,
  instructions: "Validate checkout",
  system_id: "payments",
});

describe("flowsUsingReport", () => {
  it("keeps only flows that use the selected Report", () => {
    expect(
      flowsUsingReport(
        [flow("checkout", ["risk", "privacy"]), flow("catalog", ["privacy"])],
        "risk",
      ).map(({ id }) => id),
    ).toEqual(["checkout"]);
  });

  it("returns no flows when the Report is not selected", () => {
    expect(flowsUsingReport([flow("checkout", ["risk"])], "security")).toEqual(
      [],
    );
  });
});
