import { useQuery } from "@tanstack/react-query";
import { requestApi } from "../../../../../../../api-client/apiClient";
import type {
  AgentSummarySpan,
  Evidence,
  FlowReport,
  RunSuite,
} from "../../../../../../../apiTypes";
import { useRunEvidenceQuery } from "../../../../../../queries/runDetails";

export type RunReport = {
  flows: FlowReport[];
  failedFlowIds: string[];
  summary: string;
  /** Evidence phrases of the Run the page shows. */
  summarySpans?: AgentSummarySpan[];
  /** Log lines of the Run, for the phrase dialog. */
  logs?: string[];
  /** Every Run of the suite that holds this Run. */
  runIds?: string[];
};

/**
 * Builds the report for one Run. The Run Suite that holds the Run wins. Without a suite, the
 * Run evidence becomes one flow, because the Run has no flow name (flow id is the fallback).
 * @param suites the Run Suites from GET /api/v1/run-suites
 * @param runId the Run on the report page
 * @param evidence the Run evidence, when loaded
 */
export function toRunReport(
  suites: readonly RunSuite[],
  runId: string,
  evidence: Evidence | null | undefined,
): RunReport {
  const suite = suites.find((candidate) => candidate.run_ids.includes(runId));
  const synthesis = suite?.synthesis;
  // The spans and logs come from the Run the page shows, with or without a suite.
  const summarySpans = evidence?.run.agent_summary_spans ?? [];
  const logs = evidence?.logs ?? [];
  // A suite without synthesis or flows has no report yet: fall through to the Run evidence.
  const runIds = suite && { runIds: suite.run_ids };
  if (synthesis?.flows?.length) {
    return {
      ...runIds,
      flows: synthesis.flows,
      failedFlowIds: synthesis.failed_flow_ids ?? [],
      summary: synthesis.summary,
      summarySpans,
      logs,
    };
  }
  if (!evidence) return { flows: [], failedFlowIds: [], summary: "" };
  const { run } = evidence;
  const steps = run.steps ?? [];
  const failed =
    run.status === "failed" || steps.some((step) => step.status === "failed");
  const flow: FlowReport = {
    flow_id: run.flow_id,
    flow_name: run.flow_id,
    run_id: run.id,
    verdict: failed ? "failed" : "passed",
    steps_passed: steps.filter((step) => step.status === "passed").length,
    steps_total: steps.length,
    steps,
  };
  return {
    ...runIds,
    flows: [flow],
    failedFlowIds: failed ? [flow.flow_id] : [],
    summary: run.agent_summary ?? "",
    summarySpans,
    logs,
  };
}

/** Reads the Run report: the Run Suite list plus the Run evidence. */
export function useRunReportQuery(runId: string, enabled = true) {
  const evidenceQuery = useRunEvidenceQuery(runId);
  const suitesQuery = useQuery({
    queryKey: ["run-suites"],
    queryFn: () => requestApi<RunSuite[]>("/run-suites"),
    enabled: enabled && Boolean(runId),
  });
  const evidence = evidenceQuery.data;
  // Wait for the suites so the page never shows the one-flow fallback and then the suite report. A failed suites request is not an error: the report falls back to the Run evidence.
  const data =
    evidence && !suitesQuery.isPending
      ? toRunReport(suitesQuery.data ?? [], runId, evidence)
      : undefined;
  return {
    data,
    isPending: evidenceQuery.isPending || suitesQuery.isPending,
    isError: evidenceQuery.isError,
  };
}
