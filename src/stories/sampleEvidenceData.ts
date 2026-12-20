import type {
  Evidence,
  ManagerContainerSnapshot,
  ManagerRuntimeArtifact,
} from "../apiTypes";
import { adapterStatus } from "./evidence-fixtures/adapterData";
import { artifactManifest } from "./run-evidence/artifactManifestData";
import { readyArtifactSummary } from "./evidence-fixtures/artifactSummaries";
import { comparison } from "./evidence-fixtures/comparisonData";
import { parallelism, parentReview } from "./evidence-fixtures/parallelData";
import { readyRunProgress } from "./evidence-fixtures/runProgressData";
import {
  runTimeline,
  traceArtifact,
  traceStatus,
} from "./evidence-fixtures/traceData";
import { flows, runs } from "./sampleFlowData";

export const artifacts: ManagerRuntimeArtifact[] = [
  traceArtifact,
  {
    content_type: "application/zip",
    kind: "playwright-trace",
    name: "trace.zip",
    path: "/tmp/runs/run-done/trace.zip",
    url: "/artifacts/run-done/trace.zip",
  },
  {
    content_type: "image/png",
    kind: "screenshot",
    name: "dashboard.png",
    path: "/tmp/runs/run-done/dashboard.png",
    url: "https://placehold.co/520x320/ffffff/111111?text=Dashboard",
  },
  {
    content_type: "text/plain",
    kind: "log",
    name: "agent.log",
    path: "/tmp/runs/run-done/agent.log",
    url: "/artifacts/run-done/agent.log",
  },
];

export const containerSnapshot: ManagerContainerSnapshot = {
  artifacts,
  command_line: "agent run --goal 'Sign in and reach the dashboard'",
  container_id: "8f3f7d2adf13",
  exit_code: 0,
  finished_at: "2026-07-26T09:18:00Z",
  image: "fideslayer-agent:latest",
  inspect: {},
  logs_tail: [
    "opened login page",
    "submitted credentials",
    "dashboard visible",
  ],
  name: "fideslayer-run-done",
  running: false,
  started_at: "2026-07-26T09:15:00Z",
  status: "exited",
};
export const evidence: Evidence = {
  run: runs[1],
  logs: [
    "Starting runtime",
    "Navigating to https://preview.example.com/login",
    "Dashboard greeting visible",
  ],
  artifacts,
  artifact_summary: readyArtifactSummary,
  artifact_manifest: artifactManifest(artifacts),
  artifact_status: "ready",
  run_timeline: runTimeline,
  run_progress: readyRunProgress,
  trace: traceStatus,
  comparison,
  parallelism,
  parent_review: parentReview,
  adapter_status: adapterStatus,
  langsmith: {
    enabled: true,
    endpoint: "https://api.smith.langchain.com",
    project: "fideslayer-preview",
    url: "https://smith.langchain.com/o/demo/projects/p/demo/r/abc123",
  },
  manager: {
    current: null,
    last_result: {
      container: containerSnapshot,
      failure: null,
      final_reason: "completed",
    },
  },
};
