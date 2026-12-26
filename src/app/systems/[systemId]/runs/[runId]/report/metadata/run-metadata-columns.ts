import type {
  ArtifactReference,
  Evidence,
  Run,
} from "../../../../../../../apiTypes";
import { deriveRunTiming } from "../../../../../../../components/ReportSurface/timing/runTiming";
import type { Locale } from "../../../../../../../i18n";

// The generated registry client has no usage, steps, evidence strength or reviewer kind yet.
type RunMetadataLabelKey =
  | "ui.runMetadata.row.runId"
  | "ui.runMetadata.row.status"
  | "ui.runMetadata.row.flow"
  | "ui.runMetadata.row.environment"
  | "ui.runMetadata.row.executionTarget"
  | "ui.runMetadata.row.trigger"
  | "ui.runMetadata.row.createdBy"
  | "ui.runMetadata.row.created"
  | "ui.runMetadata.row.finished"
  | "ui.runMetadata.row.runTime"
  | "ui.runMetadata.row.artifacts"
  | "ui.runMetadata.row.video"
  | "ui.runMetadata.row.logLines"
  | "ui.runMetadata.row.agentResult"
  | "ui.runMetadata.row.reviewedBy"
  | "ui.runMetadata.row.reviewDecision"
  | "ui.runMetadata.row.reviewedAt";

export interface RunMetadataRow {
  labelKey: RunMetadataLabelKey;
  value: string;
}

export interface RunMetadataColumns {
  run: RunMetadataRow[];
  timingAndCost: RunMetadataRow[];
  evidenceAndReview: RunMetadataRow[];
}

/** The part of the run evidence these columns read. */
export interface MetadataEvidence {
  run: Pick<
    Run,
    | "id"
    | "status"
    | "flow_id"
    | "environment"
    | "execution_target"
    | "trigger"
    | "created_at"
    | "finished_at"
    | "agent_result"
    | "review_decision"
    | "reviewed_at"
  >;
  logs: Evidence["logs"];
  artifact_manifest: Pick<ArtifactReference, "kind" | "content_type">[];
  started_display_name?: Evidence["started_display_name"];
}

type RawValue = string | number | null | undefined;

// Rows exist only for values the API returned. Proposed rows are not listed here.
function rows(entries: [RunMetadataLabelKey, RawValue][]): RunMetadataRow[] {
  return entries.flatMap(([labelKey, value]) => {
    const text = value?.toString() ?? "";
    return text === "" ? [] : [{ labelKey, value: text }];
  });
}

// Figma format: "14 Dec 22:41:07". Unparseable input stays as returned.
function formatTime(value: string | null | undefined, locale: Locale) {
  const date = new Date(value ?? "");
  if (isNaN(date.getTime())) return value;
  const tag = locale === "he" ? "he-IL" : "en-GB";
  const day = { day: "2-digit", month: "short" } as const;
  return `${date.toLocaleDateString(tag, day)} ${date.toLocaleTimeString(tag, { hour12: false })}`;
}

/** @param reviewedBy the approver line, already worded for the viewer; null when nobody reviewed */
export function metadataColumns(
  evidence: MetadataEvidence | undefined,
  locale: Locale,
  reviewedBy: string | null,
): RunMetadataColumns {
  const run = evidence?.run;
  const manifest = evidence?.artifact_manifest ?? [];
  const kindCounts = new Map<string, number>();
  for (const artifact of manifest) {
    kindCounts.set(artifact.kind, (kindCounts.get(artifact.kind) ?? 0) + 1);
  }
  const artifactsByKind = [...kindCounts]
    .map(([kind, count]) => `${kind} ${count.toString()}`)
    .join(", ");
  const videoCount = manifest.filter((artifact) =>
    artifact.content_type?.startsWith("video/"),
  ).length;

  return {
    run: rows([
      ["ui.runMetadata.row.runId", run?.id],
      ["ui.runMetadata.row.status", run?.status],
      ["ui.runMetadata.row.flow", run?.flow_id],
      ["ui.runMetadata.row.environment", run?.environment?.key],
      ["ui.runMetadata.row.executionTarget", run?.execution_target],
      ["ui.runMetadata.row.trigger", run?.trigger],
      ["ui.runMetadata.row.createdBy", evidence?.started_display_name],
    ]),
    timingAndCost: rows([
      ["ui.runMetadata.row.created", formatTime(run?.created_at, locale)],
      ["ui.runMetadata.row.finished", formatTime(run?.finished_at, locale)],
      [
        "ui.runMetadata.row.runTime",
        run?.finished_at ? deriveRunTiming(run).duration : null,
      ],
    ]),
    evidenceAndReview: rows([
      ["ui.runMetadata.row.artifacts", artifactsByKind],
      ["ui.runMetadata.row.video", evidence ? videoCount : null],
      ["ui.runMetadata.row.logLines", evidence?.logs.length],
      ["ui.runMetadata.row.agentResult", run?.agent_result],
      ["ui.runMetadata.row.reviewedBy", reviewedBy],
      ["ui.runMetadata.row.reviewDecision", run?.review_decision],
      ["ui.runMetadata.row.reviewedAt", formatTime(run?.reviewed_at, locale)],
    ]),
  };
}
