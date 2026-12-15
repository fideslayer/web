import { useParams, useSearchParams } from "next/navigation";
import { useRunEvidenceQuery } from "../../../../../queries/runDetails";
import {
  resolveRunVerdictState,
  useGateVerdictQuery,
} from "../verdict/run-verdict-state";
import { useRunReportQuery } from "./run-report-query";
import { RunReportView } from "./RunReportView";

export function RunReportPage() {
  const parameters = useParams<Record<string, string>>() ?? {};
  const systemId = decodeURIComponent(parameters.systemId ?? "");
  const runId = decodeURIComponent(parameters.runId ?? "");
  const search = useSearchParams()?.toString() ?? "";
  const evidenceQuery = useRunEvidenceQuery(runId);
  const reportQuery = useRunReportQuery(runId);
  const gateQuery = useGateVerdictQuery(systemId);
  const evidence = evidenceQuery.data;

  return (
    <RunReportView
      systemId={systemId}
      runId={runId}
      state={
        reportQuery.isPending
          ? null
          : resolveRunVerdictState(evidence?.run, gateQuery.data ?? null)
      }
      report={reportQuery.data}
      manifest={(evidence?.artifact_manifest ?? []).filter(
        (artifact) => artifact.url != null,
      )}
      prUrl={gateQuery.data?.pull_request?.url ?? null}
      search={search}
    />
  );
}
