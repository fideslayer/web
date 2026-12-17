import { describe, expect, it } from "vitest";
import type {
  Evidence,
  FlowReport,
  RunStepResult,
  RunSuite,
} from "../../../../../../../apiTypes";
import { evidence as sampleEvidence } from "../../../../../../../stories/sampleEvidenceData";
import { toRunReport } from "./run-report-query";

function flow(flowId: string, verdict: FlowReport["verdict"]): FlowReport {
  return {
    flow_id: flowId,
    flow_name: `Flow ${flowId}`,
    run_id: `run_${flowId}`,
    verdict,
    steps_passed: verdict === "passed" ? 1 : 0,
    steps_total: 1,
    steps: [],
  };
}

function suite(
  runIds: string[],
  flows: FlowReport[],
  failedFlowIds: string[],
): RunSuite {
  return {
    id: "suite_1",
    change_context: {},
    environment: { key: "prod", system_id: "payments" },
    flow_ids: flows.map((item) => item.flow_id),
    run_ids: runIds,
    status: "failed",
    created_at: "2026-12-15T00:00:00Z",
    updated_at: "2026-12-15T00:00:00Z",
    synthesis: {
      summary: "Two flows failed.",
      run_report_count: flows.length,
      flow_count: flows.length,
      conclusions: [],
      blockers: [],
      gaps: [],
      open_questions: [],
      flows,
      failed_flow_ids: failedFlowIds,
    },
  };
}

function evidenceWithSteps(steps: RunStepResult[]): Evidence {
  return {
    ...sampleEvidence,
    run: { ...sampleEvidence.run, id: "run_solo", flow_id: "flow_solo", steps },
  };
}

describe("toRunReport", () => {
  it("returns the flows and summary of the suite that holds the run", () => {
    const flows = [flow("a", "passed"), flow("b", "passed")];
    const report = toRunReport([suite(["run_1"], flows, [])], "run_1", null);

    expect(report.flows).toEqual(flows);
    expect(report.failedFlowIds).toEqual([]);
    expect(report.summary).toBe("Two flows failed.");
  });

  it("keeps failed_flow_ids order from the suite, not the flows order", () => {
    const flows = [
      flow("a", "failed"),
      flow("b", "passed"),
      flow("c", "failed"),
    ];
    const report = toRunReport(
      [suite(["run_1"], flows, ["c", "a"])],
      "run_1",
      null,
    );

    expect(report.failedFlowIds).toEqual(["c", "a"]);
  });

  it("builds one flow from the run evidence when no suite holds the run", () => {
    const evidence = evidenceWithSteps([
      { key: "login", status: "passed" },
      { key: "checkout", status: "failed" },
      { key: "logout", status: "skipped" },
    ]);
    const report = toRunReport(
      [suite(["other"], [], [])],
      "run_solo",
      evidence,
    );

    expect(report.flows).toHaveLength(1);
    expect(report.flows[0]).toMatchObject({
      flow_id: "flow_solo",
      run_id: "run_solo",
      verdict: "failed",
      steps_passed: 1,
      steps_total: 3,
    });
    expect(report.failedFlowIds).toEqual(["flow_solo"]);
    expect(report.summary).toBe(sampleEvidence.run.agent_summary ?? "");
  });

  it("falls back to the run evidence when the holding suite has no synthesis", () => {
    const evidence = evidenceWithSteps([{ key: "login", status: "passed" }]);
    const report = toRunReport(
      [{ ...suite(["run_solo"], [], []), synthesis: null }],
      "run_solo",
      evidence,
    );

    expect(report.flows).toHaveLength(1);
    expect(report.flows[0]).toMatchObject({
      flow_id: "flow_solo",
      verdict: "passed",
    });
  });

  it("falls back to the run evidence when the holding suite has no flows", () => {
    const evidence = evidenceWithSteps([{ key: "login", status: "passed" }]);
    const report = toRunReport(
      [suite(["run_solo"], [], [])],
      "run_solo",
      evidence,
    );

    expect(report.flows).toHaveLength(1);
    expect(report.flows[0]).toMatchObject({ flow_id: "flow_solo" });
  });

  it("returns an empty report when no suite and no evidence exist", () => {
    expect(toRunReport([], "run_x", null)).toEqual({
      flows: [],
      failedFlowIds: [],
      summary: "",
    });
  });
});
