import { useParams, useSearchParams } from "next/navigation";
import { APP_PATHS } from "../../../../../paths";
import { useRunEvidenceQuery } from "../../../../../queries/runDetails";
import { readEnforcementOffParams } from "../../../enforcement-off/enforcement-off-params";
import { withSearch } from "../report/flows/report-links";
import { useGateVerdictState } from "./run-verdict-gate";
import {
  resolveRunVerdictState,
  type RunVerdictState,
} from "./run-verdict-state";
import { VerdictHeader } from "./header/VerdictHeader";
import { RunVerdictView } from "./RunVerdictView";

export function RunVerdictPage() {
  const parameters = useParams<Record<string, string>>() ?? {};
  const systemId = decodeURIComponent(parameters.systemId ?? "");
  const runId = decodeURIComponent(parameters.runId ?? "");
  const params = useSearchParams();
  const evidenceQuery = useRunEvidenceQuery(runId);
  const gate = useGateVerdictState(systemId);

  const evidence = evidenceQuery.data;
  const isLoading = evidenceQuery.isPending && !evidenceQuery.isError;
  const state: RunVerdictState | null = isLoading
    ? null
    : evidenceQuery.isError && !evidence
      ? "no-run"
      : resolveRunVerdictState(evidence?.run, gate);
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
      header={(subtitle) => (
        <VerdictHeader runHref={runHref} runId={runId} target={subtitle} />
      )}
    />
  );
}
