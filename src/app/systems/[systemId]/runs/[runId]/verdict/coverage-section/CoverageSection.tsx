import { useParams, useSearchParams } from "next/navigation";
import { AppHeader } from "../../../../../../AppHeader/AppHeader";
import { ApiError } from "../../../../../../../api-client/apiClient";
import { useRunEvidenceQuery } from "../../../../../../queries/runDetails";
import { CoverageVerdict } from "../../../../../../../components/CoverageVerdict/CoverageVerdict";
import { ProposalList } from "./proposal-list/ProposalList";
import { ReportMissLink } from "../../../../../../../components/ReportMissLink/ReportMissLink";
import { APP_PATHS } from "../../../../../../paths";
import { useRunVerdictText } from "../run-verdict-state";
import { isNoRunError } from "../run-verdict-gate";
import { CoverageErrorState, CoverageLoadingState } from "./CoverageStates";
import { RunVerdictPage } from "../RunVerdictPage";
import {
  evidenceCounts,
  readReviewer,
  useCoverageQuery,
  useStartMissingRuns,
} from "./coverage-queries";
import {
  gateStatusKind,
  unfinishedWordOf,
  type UnfinishedWord,
} from "./gate-status/coverage-gate-state";

/**
 * The verdict route. It opens on the coverage table when the registry returns a coverage
 * list for the commit, and on the older verdict page until the registry serves coverage.
 */
export function CoverageSection() {
  const parameters = useParams<Record<string, string>>() ?? {};
  const systemId = decodeURIComponent(parameters.systemId ?? "");
  const runId = decodeURIComponent(parameters.runId ?? "");
  const t = useRunVerdictText();
  const sha = useSearchParams()?.get("sha") ?? "";
  const gate = useCoverageQuery(systemId, sha);
  const evidenceQuery = useRunEvidenceQuery(runId);
  const evidence = evidenceQuery.data;
  const start = useStartMissingRuns(systemId, sha);
  const retryGate = () => void gate.refetch();
  const retryEvidence = () => void evidenceQuery.refetch();
  // A 404 no_run means the registry has no Run for this commit: the older page handles it.
  if (gate.isError && !isNoRunError(gate.error)) {
    return (
      <CoverageErrorState
        key={gate.errorUpdatedAt}
        onRetry={retryGate}
        operation="gate read"
        status={statusOf(gate.error)}
      />
    );
  }
  const items = gate.data?.coverage;
  if (!items || items.length === 0) return <RunVerdictPage />;
  // A pending gate is not a verdict. PENDING means the run ended and waits for review.
  const kind = gateStatusKind(gate.data?.status);
  if (kind === "unknown") {
    return (
      <CoverageErrorState
        onRetry={retryGate}
        operation="unknown gate status"
        status={null}
      />
    );
  }
  let unfinished: UnfinishedWord | undefined;
  if (kind === "pending") {
    if (!evidence) {
      return evidenceQuery.isError ? (
        <CoverageErrorState
          key={evidenceQuery.errorUpdatedAt}
          onRetry={retryEvidence}
          operation="run evidence read"
          status={statusOf(evidenceQuery.error)}
        />
      ) : (
        <CoverageLoadingState />
      );
    }
    const word = unfinishedWordOf(evidence.run.status);
    if (word === null) {
      return (
        <CoverageErrorState
          onRetry={retryEvidence}
          operation="unknown run status"
          status={null}
        />
      );
    }
    unfinished = word;
  }
  return (
    <>
      <AppHeader />
      <CoverageVerdict
        evidence={{
          ...evidenceCounts(evidence),
          strength: evidence?.run.evidence_strength ?? null,
        }}
        items={items}
        onStartMissing={start.isPending ? undefined : () => start.mutate()}
        reviewer={readReviewer(evidence)}
        subtitle={t("ui.runVerdict.headSha", { sha: sha.slice(0, 7) })}
        unfinished={unfinished}
      />
      <ProposalList plan={evidence?.run.plan} runId={runId} />
      <ReportMissLink
        href={APP_PATHS.systemMissNew(systemId) + "?sha=" + sha}
      />
    </>
  );
}

function statusOf(error: unknown): number | null {
  return error instanceof ApiError ? error.status : null;
}
