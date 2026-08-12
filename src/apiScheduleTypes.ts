import type { Run } from "./apiEvidenceTypes";

export interface Schedule {
  id: string;
  system_id: string;
  flow_id: string;
  flow_version: string | null;
  environment_key: string;
  enabled: boolean;
  cadence: "weekday_daily";
  local_time: string;
  timezone: string;
  next_run_at: string;
  last_scheduled_run_id: string | null;
  last_scheduled_run_status: ScheduleRunStatus | null;
  paused_reason: string | null;
  last_occurrence: ScheduledOccurrence | null;
  created_at: string;
  updated_at: string;
}
export interface ScheduledOccurrence {
  schedule_id: string;
  scheduled_for: string;
  status: ScheduleRunStatus;
  active_run_id: string | null;
  attempt_count: number;
  next_run_at: string;
  processed_at: string;
}
export type ScheduleRunStatus =
  "enqueued" | "skipped_overlap" | "failed_transient" | { run: Run["status"] };
