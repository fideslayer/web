import {
  normalizeEvidence,
  normalizeRun,
  normalizeStartValidationRunsResponse,
  normalizeValidation,
} from "./api-modules/run-normalization";
import { requestApi } from "./apiClient";
import type {
  EvidenceResponse,
  RunResponse,
  StartValidationRunsResponsePayload,
  ValidationResponse,
} from "./api-modules/run-normalization";
import type { components as registryComponents } from "./generated/registry";
import type {
  Run,
  StartValidationRunsRequest,
  StartValidationRunsResponse,
  Validation,
} from "./apiTypes";

type EnvironmentRef = registryComponents["schemas"]["EnvironmentRef"];

export const runApi = {
  deleteAccount: () => requestApi<void>("/account", { method: "DELETE" }),
  listRuns: async () =>
    (await requestApi<RunResponse[]>("/runs")).map(normalizeRun),
  getRun: async (runId: string) =>
    normalizeRun(await requestApi<RunResponse>(`/runs/${runId}`)),
  createRun: async (flowId: string, environment?: EnvironmentRef | null) =>
    normalizeRun(
      await requestApi<RunResponse>(`/flows/${flowId}/runs`, {
        method: "POST",
        body: JSON.stringify({
          environment: environment ?? null,
        }),
      }),
    ),
  executeRun: async (
    runId: string,
    executionTarget: "local_agent" | "remote",
  ) =>
    normalizeRun(
      await requestApi<RunResponse>(`/runs/${runId}/execute`, {
        method: "POST",
        body: JSON.stringify({ execution_target: executionTarget }),
      }),
    ),
  updateRunReview: async (
    runId: string,
    review: Pick<Run, "review_decision" | "review_note">,
  ) =>
    normalizeRun(
      await requestApi<RunResponse>(`/runs/${runId}`, {
        method: "PUT",
        body: JSON.stringify(review),
      }),
    ),
  deleteRun: async (runId: string) =>
    normalizeRun(
      await requestApi<RunResponse>(`/runs/${runId}`, { method: "DELETE" }),
    ),
  listValidations: async () =>
    (await requestApi<ValidationResponse[]>("/validations")).map(
      normalizeValidation,
    ),
  createValidation: async (
    check: Pick<
      Validation,
      "change_context" | "environment_key" | "flow_ids"
    > & {
      run_ids?: string[];
    },
  ) =>
    normalizeValidation(
      await requestApi<ValidationResponse>("/validations", {
        method: "POST",
        body: JSON.stringify(check),
      }),
    ),
  startValidationRuns: async (request: StartValidationRunsRequest) =>
    normalizeStartValidationRunsResponse(
      await requestApi<StartValidationRunsResponsePayload>(
        "/validations/start",
        {
          method: "POST",
          body: JSON.stringify(request),
        },
      ),
    ),
  getEvidence: async (runId: string) =>
    normalizeEvidence(
      await requestApi<EvidenceResponse>(`/runs/${runId}/evidence`),
    ),
  startRun: async (flowId: string, environment?: EnvironmentRef | null) =>
    normalizeRun(
      await requestApi<RunResponse>(
        `/flows/${flowId}/runs`,
        environment
          ? {
              method: "POST",
              body: JSON.stringify({ environment }),
            }
          : { method: "POST" },
      ),
    ),
  stopRun: (runId: string) =>
    requestApi<RunResponse>(`/runs/${runId}/stop`, {
      method: "POST",
      body: JSON.stringify({}),
    }).then(() => ({ stopping: true })),
  review: async (
    runId: string,
    decision: "pass" | "block" | "exception",
    note: string,
  ) =>
    normalizeRun(
      await requestApi<RunResponse>(`/runs/${runId}/review`, {
        method: "POST",
        body: JSON.stringify({ decision, note }),
      }),
    ),
  archiveRun: async (runId: string) =>
    normalizeRun(
      await requestApi<RunResponse>(`/runs/${runId}/archive`, {
        method: "POST",
      }),
    ),
  unarchiveRun: async (runId: string) =>
    normalizeRun(
      await requestApi<RunResponse>(`/runs/${runId}/unarchive`, {
        method: "POST",
      }),
    ),
};
