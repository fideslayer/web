import type { Evidence } from "../../apiTypes";
import { adapterStatus } from "../evidence-fixtures/adapterData";
import { comparison } from "../evidence-fixtures/comparisonData";
import { parallelism, parentReview } from "../evidence-fixtures/parallelData";
import { runTimeline, traceStatus } from "../evidence-fixtures/traceData";
import { artifactManifest } from "./artifactManifestData";
import { artifacts, containerSnapshot, runs } from "../sampleData";
import { runningRunProgress } from "../evidence-fixtures/runProgressData";
import { runningRunProgressHebrew } from "../evidence-fixtures/runProgressHebrewData";

const runningArtifacts = artifacts.filter(
  (artifact) => artifact.kind === "trace" || artifact.kind === "log",
);

export const runningEvidence: Evidence = {
  run: runs[0],
  logs: [
    "Starting runtime",
    "Opening https://preview.example.com/checkout",
    "Adding product to cart",
  ],
  artifacts: runningArtifacts,
  artifact_summary: [
    {
      kind: "trace",
      label: "Full trace log",
      reason: null,
      requirement: "optional",
      status: "ready",
      url: "/artifacts/run-running/full-trace.jsonl",
    },
    {
      kind: "screenshot",
      label: "Checkout screenshot",
      reason: "Agent is still running",
      requirement: "conditional",
      status: "missing",
      url: null,
    },
  ],
  artifact_manifest: artifactManifest(runningArtifacts),
  artifact_status: "warning",
  run_timeline: runTimeline.slice(0, 2),
  run_progress: runningRunProgress,
  trace: {
    ...traceStatus,
    remote_trace_export_status: "unavailable",
    remote_trace_export_status_reason: "run still active",
  },
  comparison: { ...comparison, comparison_status: "partial" },
  parallelism,
  parent_review: parentReview,
  adapter_status: {
    ...adapterStatus,
    adapter_status: "available",
    job_status: "running",
    artifact_status: "degraded",
  },
  langsmith: null,
  manager: {
    current: {
      ...containerSnapshot,
      exit_code: null,
      finished_at: null,
      name: "fideslayer-run-running",
      running: true,
      status: "running",
    },
    last_result: null,
  },
};

export const runningEvidenceHebrew: Evidence = {
  ...runningEvidence,
  run_progress: runningRunProgressHebrew,
};
