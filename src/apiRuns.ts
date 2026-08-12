import { requestApi } from "./apiClient";
import type {
  Evidence,
  Run,
  StartValidationRunsRequest,
  StartValidationRunsResponse,
  Validation,
} from "./apiTypes";

export const runApi = {
  deleteAccount: () => requestApi<void>("/account", { method: "DELETE" }),
  listRuns: () => requestApi<Run[]>("/runs"),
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
  getEvidence: (runId: string) =>
    requestApi<Evidence>(`/runs/${runId}/evidence`),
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
