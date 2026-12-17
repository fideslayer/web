import type {
  ArtifactReference,
  SummaryEvidenceRef,
} from "../../../../../../../../apiTypes";
import {
  artifactLabel,
  formatClock,
  type ReportTranslator,
} from "./evidence-describe";

export type EvidenceRow = { label: string; value: string };

/** The label and the detail of one reference that is not a step. */
function detailRow(
  ref: Exclude<SummaryEvidenceRef, { kind: "step" }>,
  shotId: string | undefined,
  manifest: readonly ArtifactReference[],
  t: ReportTranslator,
): EvidenceRow {
  switch (ref.kind) {
    case "artifact":
      return {
        label: t(
          ref.artifact_id === shotId
            ? "ui.runReport.evidenceScreenshot"
            : "ui.runReport.evidenceArtifact",
        ),
        value: artifactLabel(manifest, ref.artifact_id, t),
      };
    case "video":
      return {
        label: t("ui.runReport.evidenceVideo"),
        value: formatClock(ref.start_ms) + "–" + formatClock(ref.end_ms),
      };
    case "log":
      return {
        label: t("ui.runReport.evidenceLog"),
        value: t("ui.runReport.evidenceLines", {
          start: ref.start_line,
          end: ref.end_line,
        }),
      };
  }
}

/**
 * Builds the labelled rows of the evidence list (Figma R4): the step leads each value.
 * Only facts the API sent appear: the design's "selected" and "play" have no source.
 * @param evidence the evidence of the phrase
 * @param shotId the artifact shown as the screenshot, if any
 * @param manifest the artifacts of the Run
 * @param t the report translator
 * @returns one row per reference; a lone step becomes its own row
 */
export function evidenceRows(
  evidence: readonly SummaryEvidenceRef[],
  shotId: string | undefined,
  manifest: readonly ArtifactReference[],
  t: ReportTranslator,
): EvidenceRow[] {
  const step = evidence.find((ref) => ref.kind === "step");
  const rows = evidence.flatMap((ref) =>
    ref.kind === "step" ? [] : [detailRow(ref, shotId, manifest, t)],
  );
  if (!step) return rows;
  const stepText = t("ui.runReport.evidenceStep", { key: step.step_key });
  return rows.length > 0
    ? rows.map((row) => ({ ...row, value: stepText + " · " + row.value }))
    : [{ label: t("ui.runReport.evidenceStepLabel"), value: step.step_key }];
}
