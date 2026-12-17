import type { Evidence } from "../../apiTypes";

export const adapterStatus: Evidence["adapter_status"] = {
  adapter_status: "available",
  namespace: "staging",
  job_name: "fideslayer-run-run-done",
  job_status: "complete",
  pod_status_summary: "1 pod completed",
  artifact_status: "available",
  last_transition_at: "2026-07-26T09:18:00Z",
  reason: null,
  message: "Report and Evidence Bundle uploaded before Job completion.",
  diagnostic_refs: [],
};
