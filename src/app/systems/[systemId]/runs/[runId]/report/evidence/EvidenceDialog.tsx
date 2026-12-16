import { Group, Modal } from "@mantine/core";
import Link from "next/link";
import { APP_PATHS } from "../../../../../../paths";
import type {
  AgentSummarySpan,
  ArtifactReference,
  SummaryEvidenceRef,
} from "../../../../../../../apiTypes";
import { useRunReportText } from "../i18n/run-report.translation";
import {
  artifactLabel,
  dialogTitle,
  formatClock,
  type ReportTranslator,
} from "./segments/evidence-describe";
import "./evidence-dialog.css";

export type EvidenceDialogProps = {
  opened: boolean;
  onClose: () => void;
  span: AgentSummarySpan;
  /** True when the span belongs to a failed flow. */
  failed: boolean;
  flowName: string | null;
  systemId: string;
  runId: string;
  manifest: readonly ArtifactReference[];
  logs: readonly string[];
};

/** Text of one evidence reference in the dialog list. */
function listLabel(
  ref: SummaryEvidenceRef,
  manifest: readonly ArtifactReference[],
  t: ReportTranslator,
): string {
  switch (ref.kind) {
    case "step":
      return t("ui.runReport.evidenceStep", { key: ref.step_key });
    case "artifact":
      return artifactLabel(manifest, ref.artifact_id, t);
    case "video":
      return t("ui.runReport.evidenceClip", {
        start: formatClock(ref.start_ms),
        end: formatClock(ref.end_ms),
      });
    case "log":
      return t("ui.runReport.evidenceLines", {
        start: ref.start_line,
        end: ref.end_line,
      });
  }
}

/**
 * Shows the evidence behind one summary phrase: the screenshot, the other evidence and the log.
 * Mantine traps focus, closes on Escape and outside clicks, and returns focus to the phrase.
 * @param props the phrase, its flow and the Run evidence
 * @returns the evidence dialog
 */
export function EvidenceDialog(props: EvidenceDialogProps) {
  const {
    opened,
    onClose,
    span,
    failed,
    flowName,
    systemId,
    runId,
    manifest,
    logs,
  } = props;
  const t = useRunReportText();
  const evidence = span.evidence ?? [];
  const shot = evidence.find(
    (ref): ref is Extract<SummaryEvidenceRef, { kind: "artifact" }> =>
      ref.kind === "artifact" &&
      Boolean(
        manifest.find(
          (artifact) =>
            artifact.artifact_id === ref.artifact_id &&
            artifact.content_type?.startsWith("image/"),
        )?.url,
      ),
  );
  const shotArtifact = manifest.find(
    (artifact) => artifact.artifact_id === shot?.artifact_id,
  );
  const others = evidence.filter((ref) => ref !== shot);
  return (
    <Modal
      centered
      onClose={onClose}
      opened={opened}
      radius={0}
      size={880}
      classNames={{ title: "evidence-dialog-kicker" }}
      title={dialogTitle(t, flowName, failed)}
      withCloseButton={false}
    >
      <div className="evidence-dialog">
        <p className="evidence-dialog-sentence">{span.text}</p>
        {shotArtifact?.url ? (
          <img
            alt={shotArtifact.label}
            className="evidence-dialog-shot"
            src={shotArtifact.url}
          />
        ) : null}
        {others.length > 0 ? (
          <ul className="evidence-dialog-list">
            {others.map((reference) => {
              const label = listLabel(reference, manifest, t);
              return <li key={label}>{label}</li>;
            })}
          </ul>
        ) : null}
        {evidence.map((reference) =>
          reference.kind === "log" && logs.length > 0 ? (
            <pre
              className="evidence-dialog-lines"
              key={`${reference.start_line}-${reference.end_line}`}
            >
              {logs
                .slice(reference.start_line - 1, reference.end_line)
                .join("\n")}
            </pre>
          ) : null,
        )}
        <Group className="evidence-dialog-actions" justify="flex-start">
          <button className="run-report-action" onClick={onClose} type="button">
            {t("ui.runReport.evidenceClose")}
          </button>
          {span.flow_id ? (
            <Link
              className="run-report-action"
              href={APP_PATHS.systemRunFlow(systemId, runId, span.flow_id)}
            >
              {t("ui.runReport.evidenceOpenFlow", { name: flowName ?? "" })}
            </Link>
          ) : null}
        </Group>
      </div>
    </Modal>
  );
}
