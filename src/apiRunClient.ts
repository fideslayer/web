import type {
  Evidence,
  Run,
  Schedule,
  StartValidationRunsRequest,
  StartValidationRunsResponse,
  Validation,
} from "./apiTypes";
import { requestApi } from "./apiRequest";

const systemPath = (systemId: string) =>
  `/systems/${encodeURIComponent(systemId)}`;

export const runApi = {
  listSchedules: () => requestApi<Schedule[]>("/schedules"),
  listSystemSchedules: (systemId: string) =>
    requestApi<Schedule[]>(`${systemPath(systemId)}/schedules`),
  createSchedule: (
    schedule: Pick<
      Schedule,
      "flow_id" | "environment_key" | "local_time" | "timezone"
    >,
  ) =>
    requestApi<Schedule>("/schedules", {
      method: "POST",
      body: JSON.stringify(schedule),
    }),
  createSystemSchedule: (
    systemId: string,
    schedule: Pick<
      Schedule,
      "flow_id" | "environment_key" | "local_time" | "timezone"
    >,
  ) =>
    requestApi<Schedule>(`${systemPath(systemId)}/schedules`, {
      method: "POST",
      body: JSON.stringify(schedule),
    }),
  pauseSchedule: (scheduleId: string, reason: string) =>
    requestApi<Schedule>(`/schedules/${scheduleId}/pause`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    }),
  resumeSchedule: (scheduleId: string) =>
    requestApi<Schedule>(`/schedules/${scheduleId}/resume`, { method: "POST" }),
  listRuns: () => requestApi<Run[]>("/runs"),
  listValidations: () => requestApi<Validation[]>("/validations"),
  createValidation: (
    check: Pick<
      Validation,
      "change_context" | "environment_key" | "flow_ids"
    > & { run_ids?: string[] },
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
