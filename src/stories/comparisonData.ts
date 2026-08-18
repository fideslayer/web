import type { Evidence } from "../apiTypes";

export const comparison: Evidence["comparison"] = {
  verdict: "improved",
  current_run_id: "run-done",
  baseline_run_id: "run-baseline",
  comparison_key: {
    flow_id: "flow-login",
    flow_version: "login_works",
    environment: { system_id: "system-default", key: "default" },
  },
  baseline_selection: {
    strategy: "latest_completed_prior_same_comparison_key",
    selected_completed_at: "2026-07-26T08:40:00Z",
    reason: null,
  },
  baseline_run: {
    run_id: "run-baseline",
    status: "failed",
    agent_result: 0.2,
    environment: { system_id: "system-default", key: "default" },
    completed_at: "2026-07-26T08:40:00Z",
  },
  current_run: {
    run_id: "run-done",
    status: "done",
    agent_result: 0.93,
    environment: { system_id: "system-default", key: "default" },
    completed_at: "2026-07-26T09:18:00Z",
  },
  meaningful_changes: [
    {
      change_type: "status",
      label: "Run status changed",
      baseline: "failed",
      current: "done",
    },
    {
      change_type: "agent_result",
      label: "Agent score changed",
      baseline: "0.20",
      current: "0.93",
    },
  ],
  evidence_links: [
    {
      label: "Evidence Bundle",
      current_url: "/api/v1/runs/run-done/evidence",
      baseline_url: "/api/v1/runs/run-baseline/evidence",
    },
  ],
  recommended_action: "no_action",
  comparison_status: "complete",
  reason: null,
};
