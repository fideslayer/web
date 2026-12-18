import { expect, test } from "vitest";
import type { FlowReport } from "../../../../../../../../apiTypes";
import type { RunReport } from "../../query/run-report-query";
import { flowPageModel } from "./flow-page-model";

function flow(flowId: string, verdict: FlowReport["verdict"]): FlowReport {
  return {
    flow_id: flowId,
    flow_name: `Flow ${flowId}`,
    run_id: `run_${flowId}`,
    verdict,
    steps_passed: 0,
    steps_total: 0,
    steps: [],
  };
}

const report = (flows: FlowReport[], failedFlowIds: string[]): RunReport => ({
  flows,
  failedFlowIds,
  summary: "",
});

test("a failed flow moves to the next failed flow in failed order", () => {
  const model = flowPageModel(
    report(
      [flow("a", "failed"), flow("b", "passed"), flow("c", "failed")],
      ["a", "c"],
    ),
    "a",
  );
  expect(model?.index).toBe(1);
  expect(model?.total).toBe(3);
  expect(model?.next?.flow_id).toBe("c");
});

test("the last failed flow wraps to the first failed flow", () => {
  const model = flowPageModel(
    report(
      [flow("a", "failed"), flow("b", "passed"), flow("c", "failed")],
      ["a", "c"],
    ),
    "c",
  );
  expect(model?.next?.flow_id).toBe("a");
});

test("a single failed flow has no next flow", () => {
  const model = flowPageModel(
    report([flow("a", "failed"), flow("b", "passed")], ["a"]),
    "a",
  );
  expect(model?.next).toBeNull();
});

test("a passed flow in the middle points to the next flow in list order", () => {
  const model = flowPageModel(
    report(
      [flow("a", "failed"), flow("b", "passed"), flow("c", "passed")],
      ["a"],
    ),
    "b",
  );
  expect(model?.index).toBe(2);
  expect(model?.next?.flow_id).toBe("c");
});

test("the last passed flow has no next flow", () => {
  const model = flowPageModel(
    report([flow("a", "failed"), flow("b", "passed")], ["a"]),
    "b",
  );
  expect(model?.next).toBeNull();
});

test("an unknown flow id has no model", () => {
  expect(flowPageModel(report([flow("a", "passed")], []), "zzz")).toBeNull();
});

test("the evidence step is the failed step, else the last step", () => {
  const failing: FlowReport = {
    ...flow("a", "failed"),
    failed_step_key: "pay",
    steps: [
      { key: "open", status: "passed" },
      { key: "pay", status: "failed" },
      { key: "save", status: "skipped" },
    ],
  };
  const passing: FlowReport = {
    ...flow("b", "passed"),
    steps: [
      { key: "open", status: "passed" },
      { key: "save", status: "passed" },
    ],
  };
  const model = flowPageModel(report([failing, passing], ["a"]), "a");
  expect(model?.evidenceStep?.key).toBe("pay");
  expect(
    flowPageModel(report([failing, passing], ["a"]), "b")?.evidenceStep?.key,
  ).toBe("save");
});
