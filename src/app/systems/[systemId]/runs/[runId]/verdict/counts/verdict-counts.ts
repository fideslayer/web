import type { SquareResult } from "../../../../../../../components/FigureStrip/FigureStrip";
import type { RunReport } from "../../report/query/run-report-query";

/** One flow or step of the Run report, with the facts a square shows and links to. */
export type VerdictItem = {
  result: SquareResult;
  id: string;
  /** The flow id, shared by a flow and its steps. */
  group: string;
  kind: "flow" | "step";
  flowName: string;
  /** 1-based position of the flow in the report. */
  flowNumber: number;
  /** The step key, for a step. */
  stepKey?: string;
  /** 1-based position of the step in its flow, for a step. */
  stepNumber?: number;
};

export type VerdictCounts = { flows: VerdictItem[]; steps: VerdictItem[] };

const STEP_RESULT = {
  passed: "pass",
  failed: "fail",
  skipped: "skipped",
} as const;

const FLOW_RESULT = { passed: "pass", failed: "fail" } as const;

/**
 * One item per flow and per step of the Run report, in report order.
 * Null when the report has fewer than two flows (one flow needs no figures).
 */
export function verdictCounts(
  report: RunReport | undefined,
): VerdictCounts | null {
  if (!report || report.flows.length < 2) return null;
  return {
    flows: report.flows.map((flow, index): VerdictItem => ({
      result: FLOW_RESULT[flow.verdict],
      id: `flow:${flow.flow_id}`,
      group: flow.flow_id,
      kind: "flow",
      flowName: flow.flow_name,
      flowNumber: index + 1,
    })),
    steps: report.flows.flatMap((flow, flowIndex) =>
      flow.steps.map((step, stepIndex): VerdictItem => ({
        result: STEP_RESULT[step.status],
        id: `step:${flow.flow_id}:${stepIndex + 1}`,
        group: flow.flow_id,
        kind: "step",
        flowName: flow.flow_name,
        flowNumber: flowIndex + 1,
        stepKey: step.key,
        stepNumber: stepIndex + 1,
      })),
    ),
  };
}

export const countFailed = (items: readonly { result: SquareResult }[]) =>
  items.filter((item) => item.result === "fail").length;

export const flowCounts = (counts: VerdictCounts) => ({
  failed: countFailed(counts.flows),
  total: counts.flows.length,
});
