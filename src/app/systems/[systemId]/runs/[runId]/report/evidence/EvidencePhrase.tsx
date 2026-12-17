import { Tooltip } from "@mantine/core";
import { useState } from "react";
import type {
  AgentSummarySpan,
  ArtifactReference,
} from "../../../../../../../apiTypes";
import { useRunReportText } from "../i18n/run-report.translation";
import { describeEvidence } from "./segments/evidence-describe";
import { EvidenceDialog } from "./dialog/EvidenceDialog";
import "./evidence-phrase.css";

export type EvidencePhraseProps = {
  span: AgentSummarySpan;
  /** True when the span belongs to a failed flow. */
  failed: boolean;
  flowName: string | null;
  systemId: string;
  runId: string;
  manifest: readonly ArtifactReference[];
  logs: readonly string[];
};

/**
 * One underlined summary phrase. Hover or focus shows a tooltip; press opens the evidence dialog.
 * @param props the phrase and its evidence
 * @returns the phrase button and its dialog
 */
export function EvidencePhrase(props: EvidencePhraseProps) {
  const { span, failed, flowName, systemId, runId, manifest, logs } = props;
  const t = useRunReportText();
  const [opened, setOpened] = useState(false);
  const firstEvidence = span.evidence?.[0];
  const detail = [
    firstEvidence ? describeEvidence(firstEvidence, manifest, t) : null,
    flowName,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <>
      <Tooltip
        events={{ hover: true, focus: true, touch: true }}
        label={
          <span className="evidence-tooltip">
            <strong>{span.text}</strong>
            <span>{detail}</span>
          </span>
        }
        multiline
        openDelay={120}
        position="top"
        radius={0}
        w={280}
        withinPortal
      >
        <button
          aria-haspopup="dialog"
          className={`evidence-phrase${failed ? " evidence-phrase-failed" : ""}`}
          onClick={() => setOpened(true)}
          type="button"
        >
          {span.text}
        </button>
      </Tooltip>
      <EvidenceDialog
        failed={failed}
        flowName={flowName}
        logs={logs}
        manifest={manifest}
        onClose={() => setOpened(false)}
        opened={opened}
        runId={runId}
        span={span}
        systemId={systemId}
      />
    </>
  );
}
