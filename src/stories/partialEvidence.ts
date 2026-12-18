import type { Evidence } from "../apiTypes";
import {
  artifacts,
  containerSnapshot,
  evidence,
  runtimeFailure,
} from "./sampleData";
import { partialArtifactSummary } from "./evidence-fixtures/artifactSummaries";

export const partialEvidence: Evidence = {
  ...evidence,
  artifacts: artifacts.filter(
    (artifact) => artifact.kind === "log" || artifact.kind === "trace",
  ),
  artifact_summary: partialArtifactSummary(
    runtimeFailure.browser_trace_reason ?? runtimeFailure.reason,
  ),
  manager: {
    current: null,
    last_result: {
      container: containerSnapshot,
      failure: runtimeFailure,
      final_reason: "blocked",
    },
  },
};
