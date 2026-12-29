import { useEffect } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { AppHeader } from "../../../../../../AppHeader/AppHeader";
import { CoverageVerdict } from "../../../../../../../components/CoverageVerdict/CoverageVerdict";
import { ProposalList } from "./proposal-list/ProposalList";
import { ReportMissLink } from "../../../../../../../components/ReportMissLink/ReportMissLink";
import { APP_PATHS } from "../../../../../../paths";
import { useRunVerdictText } from "../run-verdict-state";
import { isNoRunError } from "../run-verdict-gate";
import {
  CoverageErrorState,
  CoverageLoadingState,
} from "./error-state/CoverageStates";
import { RunVerdictPage } from "../RunVerdictPage";
import { useAuthSession } from "../../../../../../../auth/session/auth-session";
import {
  evidenceCounts,
  readReviewer,
  useCoverageQuery,
  useStartMissingRuns,
} from "./coverage-queries";
import {
  gateStatusKind,
  refusedStatusOf,
} from "./gate-status/coverage-gate-state";
import { usePendingGateWord } from "./gate-status/pending-gate-word";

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
  const kind = gateStatusKind(gate.data?.status);
  const { evidence, otherEvidence, ownRead, otherRead, pendingWord } =
    usePendingGateWord(
      runId,
      gate.data?.run_id,
      kind === "pending",
      Boolean(gate.data?.coverage?.length),
    );
  // One inline error at most. The other run's read shows only with earlier data.
  const failedRead = ownRead.isError
    ? ownRead
    : otherRead.isError && otherEvidence
      ? otherRead
      : null;
  const start = useStartMissingRuns(systemId, sha);
  const viewer = useAuthSession().user;
  const refetchGate = gate.refetch;
  const runStatuses = [evidence?.run.status, otherEvidence?.run.status].join(
    " ",
  );
  // The gate is read again when a run it depends on changes status, not on a timer: the gate read is costly.
  useEffect(() => {
    if (runStatuses.trim()) void refetchGate();
  }, [runStatuses, refetchGate]);
  const retryGate = () => void gate.refetch();
  // A 404 no_run means the registry has no Run for this commit: the older page handles it.
  if (gate.isError && !isNoRunError(gate.error)) {
    return (
      <CoverageErrorState
        key={gate.errorUpdatedAt}
        onRetry={retryGate}
        operation="gate read"
        error={gate.error}
      />
    );
  }
  // isLoading, not isPending: a query without a commit SHA stays pending and never loads.
  if (gate.isLoading) return <CoverageLoadingState />;
  const items = gate.data?.coverage;
  if (!items || items.length === 0) return <RunVerdictPage />;
  if (kind === "unknown") {
    return <CoverageErrorState operation="unknown gate status" unknownStatus />;
  }
  // A pending gate is not a verdict. PENDING means no run of this commit is working.
  if (kind === "pending" && pendingWord.kind !== "word") {
    if (pendingWord.kind === "loading") return <CoverageLoadingState />;
    if (pendingWord.kind === "unknown") {
      return (
        <CoverageErrorState operation="unknown run status" unknownStatus />
      );
    }
    return (
      <CoverageErrorState
        key={pendingWord.errorUpdatedAt}
        onRetry={pendingWord.retry}
        operation="run evidence read"
        error={pendingWord.error}
      />
    );
  }
  return (
    <>
      <AppHeader />
      <CoverageVerdict
        evidence={
          evidence
            ? {
                ...evidenceCounts(evidence),
                strength: evidence.run.evidence_strength ?? null,
              }
            : undefined
        }
        items={items}
        onStartMissing={start.isPending ? undefined : () => start.mutate()}
        reviewer={evidence ? readReviewer(evidence, viewer) : undefined}
        refused={refusedStatusOf(gate.data?.status)}
        subtitle={t("ui.runVerdict.headSha", { sha: sha.slice(0, 7) })}
        unfinished={
          kind === "pending" && pendingWord.kind === "word"
            ? pendingWord.word
            : undefined
        }
      />
      {start.isError ? (
        <CoverageErrorState
          inline
          operation="start missing runs"
          error={start.error}
          failedAt={start.submittedAt}
          onRetry={() => start.mutate()}
        />
      ) : null}
      {/* ProposalList needs the evidence: it holds the saved plan. */}
      {ownRead.data ? (
        <ProposalList plan={ownRead.data.run.plan} runId={runId} />
      ) : null}
      {failedRead ? (
        <CoverageErrorState
          inline
          operation={
            failedRead.data ? "run details refresh" : "run details read"
          }
          error={failedRead.error}
          failedAt={failedRead.errorUpdatedAt}
          onRetry={() => void failedRead.refetch()}
        />
      ) : null}
      <ReportMissLink
        href={APP_PATHS.systemMissNew(systemId) + "?sha=" + sha}
      />
    </>
  );
}
