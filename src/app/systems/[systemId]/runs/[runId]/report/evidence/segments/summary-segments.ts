import type { AgentSummarySpan } from "../../../../../../../../apiTypes";

export type SummarySegment = {
  text: string;
  span?: AgentSummarySpan;
  /** True when the span belongs to a flow that failed. */
  failed?: boolean;
};

/**
 * Splits the agent summary into phrases. Spans apply only when their joined text is the whole
 * summary; a suite summary with the spans of one Run stays plain text.
 * @param summary the summary text the page shows
 * @param spans the spans of the Run, when the agent sent them
 * @param failedFlowIds the flows that failed in the report
 * @returns the phrases in order
 */
export function summarySegments(
  summary: string,
  spans: readonly AgentSummarySpan[] | null | undefined,
  failedFlowIds: readonly string[] = [],
): SummarySegment[] {
  if (!spans?.length || spans.map((span) => span.text).join("") !== summary) {
    return summary ? [{ text: summary }] : [];
  }
  return spans.map((span) => ({
    text: span.text,
    span,
    failed:
      typeof span.flow_id === "string" && failedFlowIds.includes(span.flow_id),
  }));
}
