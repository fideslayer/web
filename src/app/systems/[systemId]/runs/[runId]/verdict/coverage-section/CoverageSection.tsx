import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { AppHeader } from "../../../../../../AppHeader/AppHeader";
import { ApiError } from "../../../../../../../api-client/apiClient";
import { useRunEvidenceQuery } from "../../../../../../queries/runDetails";
import { CoverageVerdict } from "../../../../../../../components/CoverageVerdict/CoverageVerdict";
import { useCoverageText } from "../../../../../../../components/CoverageVerdict/coverage.translation";
import { ProposalList } from "./proposal-list/ProposalList";
import { ReportMissLink } from "../../../../../../../components/ReportMissLink/ReportMissLink";
import { APP_PATHS } from "../../../../../../paths";
import { useRunVerdictText } from "../run-verdict-state";
import { isNoRunError } from "../run-verdict-gate";
import { RunVerdictPage } from "../RunVerdictPage";
import {
  evidenceCounts,
  gateStatusKind,
  readReviewer,
  unfinishedWordOf,
  useCoverageQuery,
  useStartMissingRuns,
  type UnfinishedWord,
} from "./coverage-queries";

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
  // A 404 no_run means the registry has no Run for this commit: the older page handles it.
  if (gate.isError && !isNoRunError(gate.error)) {
    return (
      <CoverageErrorState operation="gate read" status={statusOf(gate.error)} />
    );
  }
  const items = gate.data?.coverage;
  if (!items || items.length === 0) return <RunVerdictPage />;
  // A pending gate is not a verdict. PENDING means the run ended and waits for review.
  const kind = gateStatusKind(gate.data?.status);
  if (kind === "unknown") {
    return <CoverageErrorState operation="unknown gate status" status={null} />;
  }
  let unfinished: UnfinishedWord | undefined;
  if (kind === "pending") {
    if (!evidence) {
      return evidenceQuery.isError ? (
        <CoverageErrorState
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
        <CoverageErrorState operation="unknown run status" status={null} />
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

/**
 * Says the verdict could not be read, with a trace code the owner can find in the console.
 * It logs the operation, the HTTP status and the trace code, never the response body.
 * @param operation which read failed
 * @param status the HTTP status, when the registry answered
 */
function CoverageErrorState({
  operation,
  status,
}: {
  operation: string;
  status: number | null;
}) {
  const t = useCoverageText();
  // One code per mounted error, so the message and the log line match.
  const [traceCode] = useState(newTraceCode);
  useEffect(() => {
    console.error("[coverage] verdict read failed", {
      traceCode,
      operation,
      status,
    });
  }, [traceCode, operation, status]);
  return (
    <>
      <AppHeader />
      <section className="vcov-verdict" role="alert">
        <div className="vcov-main">
          <h1 className="vcov-word vcov-word-error">
            {t("ui.coverage.errorTitle")}
          </h1>
          <p className="vcov-reason">{t("ui.coverage.errorBody")}</p>
          <p className="vcov-kicker">
            {t("ui.coverage.traceCode", { code: traceCode })}
          </p>
        </div>
      </section>
    </>
  );
}

function CoverageLoadingState() {
  const t = useCoverageText();
  return (
    <>
      <AppHeader />
      <section className="vcov-verdict" aria-busy="true">
        <div className="vcov-main">
          <p className="vcov-reason">{t("ui.coverage.loading")}</p>
        </div>
      </section>
    </>
  );
}

function newTraceCode() {
  return Math.random().toString(36).slice(2, 10).toUpperCase();
}
