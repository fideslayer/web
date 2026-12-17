import type { Evidence } from "../../apiTypes";

export const traceArtifact: Evidence["artifacts"][number] = {
  content_type: "application/x-ndjson",
  kind: "trace",
  name: "full-trace",
  path: "/tmp/runs/run-done/full-trace.jsonl",
  url: "/artifacts/run-done/full-trace.jsonl",
};

export const runTimeline: Evidence["run_timeline"] = [
  {
    event_type: "run_started",
    label: "Run started",
    occurred_at: "2026-07-26T09:15:00Z",
    source: "server",
    artifact_url: null,
    detail: "run_id=run-done flow_id=flow-login",
  },
  {
    event_type: "agent_event",
    label: "Navigating to https://preview.example.com/login",
    occurred_at: null,
    source: "agent_log",
    artifact_url: null,
    detail: null,
  },
  {
    event_type: "evidence_capture",
    label: "Screenshot captured: dashboard.png",
    occurred_at: null,
    source: "evidence_bundle",
    artifact_url: "https://placehold.co/520x320/ffffff/111111?text=Dashboard",
    detail: "screenshot",
  },
  {
    event_type: "trace_status",
    label: "trace status: available",
    occurred_at: "2026-07-26T09:18:00Z",
    source: "adapter",
    artifact_url: null,
    detail: null,
  },
];

export const traceStatus: Evidence["trace"] = {
  trace_status: "available",
  trace_status_reason: null,
  remote_trace_export_status: "available",
  remote_trace_export_status_reason: null,
  trace_correlation_status: "available",
  trace_correlation_status_reason: null,
  trace_id: "abc123",
  traceparent: "00-abc123-0000000000000001-01",
  harness_job_id: "8f3f7d2adf13",
};
