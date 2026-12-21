import { describe, expect, it } from "vitest";
import type { FlowReport, RunStepResult } from "../../../../../../../apiTypes";
import type { RunReport } from "../../report/query/run-report-query";
import { countFailed, verdictCounts } from "./verdict-counts";

type Status = RunStepResult["status"];

const repeat = (status: Status, count: number) =>
  Array<Status>(count).fill(status);

const flow = (
  flowId: string,
  verdict: FlowReport["verdict"],
  statuses: Status[],
): FlowReport => {
  const steps = statuses.map((status, index) => ({
    key: `${flowId}-${index}`,
    status,
  }));
  return {
    flow_id: flowId,
    flow_name: flowId,
    run_id: "r",
    verdict,
    steps_passed: steps.filter((step) => step.status === "passed").length,
    steps_total: steps.length,
    steps,
  };
};

const report = (flows: FlowReport[]): RunReport => ({
  flows,
  failedFlowIds: [],
  summary: "",
});

// Five flows, 27 steps in total: 4 failed and 1 skipped.
const FIVE_FLOWS = report([
  flow("a", "failed", [...repeat("failed", 2), ...repeat("passed", 7)]),
  flow("b", "failed", [...repeat("failed", 1), ...repeat("passed", 8)]),
  flow("c", "failed", ["failed", "passed", "passed"]),
  flow("d", "passed", ["skipped", "passed", "passed"]),
  flow("e", "passed", repeat("passed", 3)),
]);

describe("verdictCounts", () => {
  it("gives one result per flow in report order", () => {
    expect(verdictCounts(FIVE_FLOWS)?.flows.map((item) => item.result)).toEqual(
      ["fail", "fail", "fail", "pass", "pass"],
    );
  });

  it("gives one result per step and counts 4 failed of 27", () => {
    const steps = verdictCounts(FIVE_FLOWS)?.steps ?? [];
    expect(steps).toHaveLength(27);
    expect(countFailed(steps)).toBe(4);
  });

  it("maps a skipped step to skipped", () => {
    expect(verdictCounts(FIVE_FLOWS)?.steps[21].result).toBe("skipped");
  });

  it("keeps a NO-GO report with zero failed flows", () => {
    const counts = verdictCounts(
      report([
        flow("a", "passed", ["passed"]),
        flow("b", "passed", ["passed"]),
      ]),
    );
    expect(counts).not.toBeNull();
    expect(counts?.flows.map((item) => item.result)).toEqual(["pass", "pass"]);
    expect(countFailed(counts?.flows ?? [])).toBe(0);
  });

  it("returns null for one flow or for no report", () => {
    expect(verdictCounts(report([FIVE_FLOWS.flows[0]]))).toBeNull();
    expect(verdictCounts(undefined)).toBeNull();
  });
});
