import { useParams, useSearchParams } from "next/navigation";
import { APP_PATHS } from "../../../../../paths";
import { useRunEvidenceQuery } from "../../../../../queries/runDetails";
import { readEnforcementOffParams } from "../../../enforcement-off/enforcement-off-params";
import { withSearch } from "../report/flows/report-links";
import { useRunReportQuery } from "../report/query/run-report-query";
import { verdictCounts } from "./counts/verdict-counts";
import { useGateVerdictState } from "./run-verdict-gate";
import {
  resolveRunVerdictState,
  type RunVerdictState,
} from "./run-verdict-state";
import { VerdictHeader } from "./header/VerdictHeader";
import { RunVerdictView } from "./RunVerdictView";
import { CoverageErrorState } from "./coverage-section/error-state/CoverageStates";
import { isNotFound } from "./coverage-section/error-state/coverage-error-cause";

export function RunVerdictPage() {
  const parameters = useParams<Record<string, string>>() ?? {};
  const systemId = decodeURIComponent(parameters.systemId ?? "");
  const runId = decodeURIComponent(parameters.runId ?? "");
  const params = useSearchParams();
  const evidenceQuery = useRunEvidenceQuery(runId);
  const gate = useGateVerdictState(systemId, { keepNoRun: true });

  const evidence = evidenceQuery.data;
  const isLoading = evidenceQuery.isPending && !evidenceQuery.isError;
  const readFailed = evidenceQuery.isError && !evidence;
  // Only a 404 means the registry has no such run. Other failed reads show their error.
  const notFound = readFailed && isNotFound(evidenceQuery.error);
  const state: RunVerdictState | null = isLoading
    ? null
    : notFound
      ? "no-run"
      : readFailed
        ? null
        : resolveRunVerdictState(evidence?.run, gate);
  const reportQuery = useRunReportQuery(runId, state === "no-go");
  if (readFailed && !notFound) {
    return (
      <CoverageErrorState
        key={evidenceQuery.errorUpdatedAt}
        operation="run details read"
        error={evidenceQuery.error}
        onRetry={() => void evidenceQuery.refetch()}
      />
    );
  }
  const counts = state === "no-go" ? verdictCounts(reportQuery.data) : null;
  const runHref = APP_PATHS.systemRun(systemId, runId);
  const reportHref = withSearch(
    APP_PATHS.systemRunReport(systemId, runId),
    params?.toString() ?? "",
  );

  return (
    <RunVerdictView
      state={state}
      evidence={evidence}
      runId={runId}
      runHref={runHref}
      reportHref={reportHref}
      enforcement={readEnforcementOffParams(params)}
      counts={counts}
      figuresPending={state === "no-go" && reportQuery.isPending}
      header={(subtitle) => (
        <VerdictHeader runHref={runHref} runId={runId} target={subtitle} />
      )}
      notice={
        evidenceQuery.isError && evidence ? (
          <CoverageErrorState
            inline
            flush
            operation="run details refresh"
            error={evidenceQuery.error}
            failedAt={evidenceQuery.errorUpdatedAt}
            onRetry={() => void evidenceQuery.refetch()}
          />
        ) : null
      }
    />
  );
}
