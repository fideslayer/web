import { requestApi } from "./apiClient";
import type {
  ArtifactReference,
  Evidence,
  EvidenceArtifactSummary,
  Run,
  StartValidationRunsRequest,
  StartValidationRunsResponse,
  Validation,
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
type EvidenceResponse = Omit<
  Evidence,
  "artifact_manifest" | "artifact_summary"
> & {
  artifact_manifest: ArtifactReferenceResponse[];
  artifact_summary: EvidenceArtifactSummaryResponse[];
};

function normalizeEvidence(evidence: EvidenceResponse): Evidence {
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

export const runApi = {
  deleteAccount: () => requestApi<void>("/account", { method: "DELETE" }),
  listRuns: () => requestApi<Run[]>("/runs"),
  getRun: (runId: string) => requestApi<Run>(`/runs/${runId}`),
  createRun: (flowId: string, environmentKey?: string | null) =>
    requestApi<Run>("/runs", {
      method: "POST",
      body: JSON.stringify({
        flow_id: flowId,
        environment_key: environmentKey ?? null,
      }),
    }),
  executeRun: (runId: string, executionTarget: "local_agent" | "remote") =>
    requestApi<Run>(`/runs/${runId}/execute`, {
      method: "POST",
      body: JSON.stringify({ execution_target: executionTarget }),
    }),
  updateRunReview: (
    runId: string,
    review: Pick<Run, "review_decision" | "review_note">,
  ) =>
    requestApi<Run>(`/runs/${runId}`, {
      method: "PUT",
      body: JSON.stringify(review),
    }),
  deleteRun: (runId: string) =>
    requestApi<Run>(`/runs/${runId}`, { method: "DELETE" }),
  listValidations: () => requestApi<Validation[]>("/validations"),
  createValidation: (
    check: Pick<
      Validation,
      "change_context" | "environment_key" | "flow_ids"
    > & {
      run_ids?: string[];
    },
  ) =>
    requestApi<Validation>("/validations", {
      method: "POST",
      body: JSON.stringify(check),
    }),
  startValidationRuns: (request: StartValidationRunsRequest) =>
    requestApi<StartValidationRunsResponse>("/validations/start", {
      method: "POST",
      body: JSON.stringify(request),
    }),
  getEvidence: async (runId: string) =>
    normalizeEvidence(
      await requestApi<EvidenceResponse>(`/runs/${runId}/evidence`),
    ),
  startRun: (flowId: string, environmentKey?: string | null) =>
    requestApi<Run>(
      `/runs/${flowId}/start`,
      environmentKey
        ? {
            method: "POST",
            body: JSON.stringify({ environment_key: environmentKey }),
          }
        : { method: "POST" },
    ),
  stopRun: (runId: string) =>
    requestApi<Run>(`/runs/${runId}/stop`, {
      method: "POST",
      body: JSON.stringify({}),
    }).then(() => ({ stopping: true })),
  review: (
    runId: string,
    decision: "pass" | "block" | "exception",
    note: string,
  ) =>
    requestApi<Run>(`/runs/${runId}/review`, {
      method: "POST",
      body: JSON.stringify({ decision, note }),
    }),
  archiveRun: (runId: string) =>
    requestApi<Run>(`/runs/${runId}/archive`, { method: "POST" }),
  unarchiveRun: (runId: string) =>
    requestApi<Run>(`/runs/${runId}/unarchive`, { method: "POST" }),
};
