import type {
  ArtifactReference,
  Evidence,
  EvidenceArtifactSummary,
  RegistryRun,
  Run,
} from "./apiTypes";

type ArtifactReferenceResponse = Omit<
  ArtifactReference,
  "content_type" | "object_key" | "reason" | "url"
> & {
  content_type?: string | null;
  object_key?: string | null;
  reason?: string | null;
  url?: string | null;
};
type EvidenceArtifactSummaryResponse = Omit<
  EvidenceArtifactSummary,
  "reason" | "url"
> & {
  reason?: string | null;
  url?: string | null;
};
export type EvidenceResponse = Omit<
  Evidence,
  "artifact_manifest" | "artifact_summary"
> & {
  artifact_manifest: ArtifactReferenceResponse[];
  artifact_summary: EvidenceArtifactSummaryResponse[];
};
export type RunResponse = Omit<Run, "environment_key"> & {
  environment?: RegistryRun["environment"];
  environment_key?: string | null;
};

export function normalizeRun(run: RunResponse): Run {
  return {
    ...run,
    agent_result: run.agent_result ?? null,
    agent_summary: run.agent_summary ?? null,
    archived_at: run.archived_at ?? null,
    blocked_bucket: run.blocked_bucket ?? null,
    confidence: run.confidence ?? null,
    environment_key: run.environment?.key ?? run.environment_key ?? null,
    execution_target: run.execution_target ?? null,
    finished_at: run.finished_at ?? null,
    report: run.report ?? null,
    report_answers: run.report_answers ?? null,
    review_decision: run.review_decision ?? null,
    review_note: run.review_note ?? null,
    reviewed_at: run.reviewed_at ?? null,
  };
}

export function normalizeEvidence(evidence: EvidenceResponse): Evidence {
  return {
    ...evidence,
    artifact_manifest: evidence.artifact_manifest.map((artifact) => ({
      ...artifact,
      content_type: artifact.content_type ?? null,
      object_key: artifact.object_key ?? null,
      reason: artifact.reason ?? null,
      url: artifact.url ?? null,
    })),
    artifact_summary: evidence.artifact_summary.map((artifact) => ({
      ...artifact,
      reason: artifact.reason ?? null,
      url: artifact.url ?? null,
    })),
  };
}
