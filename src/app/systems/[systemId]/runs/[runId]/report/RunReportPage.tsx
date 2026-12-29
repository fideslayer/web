import { useParams, useSearchParams } from "next/navigation";
import { useRunEvidenceQuery } from "../../../../../queries/runDetails";
import { useGateVerdictState } from "../verdict/run-verdict-gate";
import { resolveRunVerdictState } from "../verdict/run-verdict-state";
import { useRunReportQuery } from "./query/run-report-query";
import { useRunArtifacts } from "./query/use-run-artifacts";
import { RunReportView } from "./RunReportView";

export function RunReportPage() {
  const parameters = useParams<Record<string, string>>() ?? {};
  const systemId = decodeURIComponent(parameters.systemId ?? "");
  const runId = decodeURIComponent(parameters.runId ?? "");
  const search = useSearchParams()?.toString() ?? "";
  const evidenceQuery = useRunEvidenceQuery(runId);
  const reportQuery = useRunReportQuery(runId);
  const gate = useGateVerdictState(systemId);
  const evidence = evidenceQuery.data;
  // The gate is idle (no full SHA in the URL) unless it is loading.
  const loading = reportQuery.isPending || gate.kind === "loading";

  // Only this Run: the flow pages show the files of the other Runs of its suite.
  const artifacts = useRunArtifacts([runId], {
    elsewhere: new Set(
      reportQuery.data?.flows
        .filter((flow) => flow.run_id !== runId)
        .map((flow) => flow.flow_id),
    ),
  });

  return (
    <RunReportView
      artifacts={artifacts}
      systemId={systemId}
      runId={runId}
      state={
        loading || reportQuery.isError
          ? null
          : resolveRunVerdictState(evidence?.run, gate)
      }
      report={reportQuery.data}
      manifest={(evidence?.artifact_manifest ?? []).filter(
        (artifact) => artifact.url != null,
      )}
      prUrl={
        gate.kind === "verdict" && gate.verdict.run_id === runId
          ? (gate.verdict.pull_request?.url ?? null)
          : null
      }
      search={search}
      isError={reportQuery.isError}
    />
  );
}
