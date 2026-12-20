import type {
  ArtifactReference,
  SummaryEvidenceRef,
} from "../../../../../../../../apiTypes";
import type { RunReportTranslationKey } from "../../i18n/run-report.translation";

/** The part of a manifest entry that names an artifact. */
export type EvidenceArtifact = Pick<ArtifactReference, "artifact_id" | "label">;

export type ReportTranslator = (
  key: RunReportTranslationKey,
  variables?: Record<string, string | number>,
) => string;

/**
 * Formats a video position as m:ss.
 * @param ms the position in milliseconds
 * @returns the clock text, for example 0:33
 */
export function formatClock(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/** Returns the label of an artifact from the manifest, or a generic word when it is missing. */
export function artifactLabel(
  manifest: readonly EvidenceArtifact[],
  artifactId: string,
  t: ReportTranslator,
): string {
  return (
    manifest.find((artifact) => artifact.artifact_id === artifactId)?.label ??
    t("ui.runReport.evidenceArtifact")
  );
}

/**
 * Builds the dialog title: the kicker, then the flow name and its status.
 * @param t the report translator
 * @param flowName the flow name, or null when the span has no flow
 * @param failed true when the flow failed
 * @returns the title text, for example "Evidence · Onboarding · Passed"
 */
export function dialogTitle(
  t: ReportTranslator,
  flowName: string | null,
  failed: boolean,
): string {
  return [
    t("ui.runReport.evidenceKicker"),
    flowName,
    flowName &&
      t(failed ? "ui.runReport.flowFailed" : "ui.runReport.flowPassed"),
  ]
    .filter(Boolean)
    .join(" · ");
}

/**
 * Describes one evidence reference in one short line, for the tooltip.
 * @param ref the evidence reference of a phrase
 * @param manifest the artifacts of the Run
 * @param t the report translator
 * @returns the detail line, for example "Video at 0:33"
 */
export function describeEvidence(
  ref: SummaryEvidenceRef,
  manifest: readonly EvidenceArtifact[],
  t: ReportTranslator,
): string {
  switch (ref.kind) {
    case "step":
      return t("ui.runReport.evidenceStep", { key: ref.step_key });
    case "artifact":
      return artifactLabel(manifest, ref.artifact_id, t);
    case "video":
      return t("ui.runReport.evidenceVideoAt", {
        time: formatClock(ref.start_ms),
      });
    case "log":
      return t("ui.runReport.evidenceLines", {
        start: ref.start_line,
        end: ref.end_line,
      });
  }
}
