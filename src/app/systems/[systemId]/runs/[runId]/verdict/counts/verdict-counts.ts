import type { SquareResult } from "../../../../../../../components/FigureStrip/FigureStrip";
import type { RunReport } from "../../report/query/run-report-query";

export type VerdictCounts = { flows: SquareResult[]; steps: SquareResult[] };

const STEP_RESULT = {
  passed: "pass",
  failed: "fail",
  skipped: "skipped",
} as const;

const FLOW_RESULT = { passed: "pass", failed: "fail" } as const;

/**
 * One result per flow and per step of the Run report, in report order.
 * Null when the report has fewer than two flows (one flow needs no figures).
 */
export function verdictCounts(
  report: RunReport | undefined,
): VerdictCounts | null {
  if (!report || report.flows.length < 2) return null;
  return {
    flows: report.flows.map((flow): SquareResult => FLOW_RESULT[flow.verdict]),
    steps: report.flows.flatMap((flow) =>
      flow.steps.map((step) => STEP_RESULT[step.status]),
    ),
  };
}

export const countFailed = (results: readonly SquareResult[]) =>
  results.filter((result) => result === "fail").length;

export const flowCounts = (counts: VerdictCounts) => ({
  failed: countFailed(counts.flows),
  total: counts.flows.length,
});
