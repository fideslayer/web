import { Fragment } from "react";
import type {
  AgentSummarySpan,
  ArtifactReference,
  FlowReport,
} from "../../../../../../../apiTypes";
import { EvidencePhrase } from "./EvidencePhrase";
import { summarySegments } from "./segments/summary-segments";

export type SummaryTextProps = {
  summary: string;
  spans?: AgentSummarySpan[] | null;
  failedFlowIds: readonly string[];
  flows: readonly FlowReport[];
  logs: readonly string[];
  manifest: readonly ArtifactReference[];
  systemId: string;
  runId: string;
};

/**
 * Renders the agent summary. Phrases with evidence become buttons; the rest stays plain text.
 * @param props the summary, its spans and the Run evidence
 * @returns the summary content
 */
export function SummaryText(props: SummaryTextProps) {
  const { summary, spans, failedFlowIds, flows, ...shared } = props;
  // Character offset of each phrase: a stable React key without the array index.
  let offset = 0;
  return (
    <>
      {summarySegments(summary, spans, failedFlowIds).map((segment) => {
        const key = offset;
        offset += segment.text.length;
        const span = segment.span;
        if (!span || !span.evidence?.length) {
          return <Fragment key={key}>{segment.text}</Fragment>;
        }
        return (
          <EvidencePhrase
            failed={Boolean(segment.failed)}
            flowName={
              flows.find((flow) => flow.flow_id === span.flow_id)?.flow_name ??
              null
            }
            key={key}
            span={span}
            {...shared}
          />
        );
      })}
    </>
  );
}
