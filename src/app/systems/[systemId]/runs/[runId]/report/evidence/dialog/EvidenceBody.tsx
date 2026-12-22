import Link from "next/link";
import { APP_PATHS } from "../../../../../../../paths";
import type { SummaryEvidenceRef } from "../../../../../../../../apiTypes";
import { useRunReportText } from "../../i18n/run-report.translation";
import { useArtifactSource } from "../../../../../../../../artifact-access/artifact-access";
import { evidenceRows } from "../segments/evidence-rows";
import type { EvidenceDialogProps } from "./EvidenceDialog";
import "../../chrome/run-report-actions.css";

/**
 * The content of the evidence dialog and the mobile sheet (Figma R4, R4b, M4):
 * sentence, screenshot beside a labelled list, log lines, actions.
 * @param props the phrase, its flow and the Run evidence
 * @returns the body, without the frame
 */
export function EvidenceBody(props: EvidenceDialogProps) {
  const { onClose, span, flowName, systemId, runId, manifest, logs } = props;
  const t = useRunReportText();
  const evidence = span.evidence ?? [];
  const shot = evidence
    .filter(
      (ref): ref is Extract<SummaryEvidenceRef, { kind: "artifact" }> =>
        ref.kind === "artifact",
    )
    .map((ref) => manifest.find((a) => a.artifact_id === ref.artifact_id))
    .find((a) => a?.url && a.content_type?.startsWith("image/"));
  const shotSource = useArtifactSource(shot?.url ?? null);
  const rows = evidenceRows(evidence, shot?.artifact_id, manifest, t);
  const lines = evidence.flatMap((ref) =>
    ref.kind === "log" ? logs.slice(ref.start_line - 1, ref.end_line) : [],
  );
  return (
    <div className="evidence-dialog">
      <p className="evidence-dialog-sentence">{span.text}</p>
      <div className="evidence-dialog-main">
        {shot ? (
          <img
            alt={shot.label}
            className="evidence-dialog-shot"
            src={shotSource ?? undefined}
          />
        ) : null}
        {rows.length > 0 ? (
          <dl className="evidence-dialog-list">
            {rows.map(({ label, value }) => (
              <div className="evidence-dialog-row" key={label + value}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
      {lines.length > 0 ? (
        <pre className="evidence-dialog-lines">{lines.join("\n")}</pre>
      ) : null}
      <div className="evidence-dialog-actions">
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
      </div>
    </div>
  );
}
