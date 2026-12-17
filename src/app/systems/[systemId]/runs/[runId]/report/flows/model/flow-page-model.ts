import type {
  FlowReport,
  RunStepResult,
} from "../../../../../../../../apiTypes";
import type { RunReport } from "../../query/run-report-query";

export type FlowPageModel = {
  flow: FlowReport;
  /** 1-based position of the flow in the report. */
  index: number;
  total: number;
  /** The failed step, else the last step. Null when the flow has no steps. */
  evidenceStep: RunStepResult | null;
  /** 1-based position of the evidence step in the flow. 0 when the flow has no steps. */
  evidenceStepNumber: number;
  /** Failed flow: next failing flow (wraps). Passed flow: next flow in list order. */
  next: FlowReport | null;
};

/**
 * Builds the model of the flow page for one flow of the Run report.
 * @param report the Run report
 * @param flowId the flow on the page
 * @returns the model, or null when the report has no such flow
 */
export function flowPageModel(
  report: RunReport,
  flowId: string,
): FlowPageModel | null {
  const position = report.flows.findIndex((flow) => flow.flow_id === flowId);
  if (position === -1) return null;
  const flow = report.flows[position];
  const shown = evidenceStep(flow);
  return {
    flow,
    index: position + 1,
    total: report.flows.length,
    evidenceStep: shown,
    evidenceStepNumber: shown ? flow.steps.indexOf(shown) + 1 : 0,
    next:
      flow.verdict === "failed"
        ? nextFailingFlow(report, flowId)
        : (report.flows[position + 1] ?? null),
  };
}

function evidenceStep(flow: FlowReport): RunStepResult | null {
  return (
    flow.steps.find((step) => step.key === flow.failed_step_key) ??
    flow.steps.find((step) => step.status === "failed") ??
    flow.steps.at(-1) ??
    null
  );
}

/** Walks the failed flow ids after this flow, then wraps to the start. */
function nextFailingFlow(report: RunReport, flowId: string): FlowReport | null {
  const order = report.failedFlowIds;
  const at = order.indexOf(flowId);
  const ring =
    at === -1 ? order : [...order.slice(at + 1), ...order.slice(0, at)];
  const nextId = ring.find((id) =>
    report.flows.some((flow) => flow.flow_id === id),
  );
  return report.flows.find((flow) => flow.flow_id === nextId) ?? null;
}

/** The flow time: time to failure, else the sum of the step durations. */
export function flowTimeMs(model: FlowPageModel): number | null {
  const { flow } = model;
  if (typeof flow.time_to_failure_ms === "number")
    return flow.time_to_failure_ms;
  const durations = flow.steps
    .map((step) => step.duration_ms)
    .filter((ms): ms is number => typeof ms === "number");
  return durations.length > 0
    ? durations.reduce((sum, ms) => sum + ms, 0)
    : null;
}
