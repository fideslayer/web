import { useParams, useSearchParams } from "next/navigation";
import { AppHeader } from "../../../../../../AppHeader/AppHeader";
import { useRunEvidenceQuery } from "../../../../../../queries/runDetails";
import { CoverageVerdict } from "../../../../../../../components/CoverageVerdict/CoverageVerdict";
import { ProposalList } from "./proposal-list/ProposalList";
import { ReportMissLink } from "../../../../../../../components/ReportMissLink/ReportMissLink";
import { APP_PATHS } from "../../../../../../paths";
import { useRunVerdictText } from "../run-verdict-state";
import { StartRunsError } from "../../../../../../../telemetry/start-runs-failure";
import { RunVerdictPage } from "../RunVerdictPage";
import {
  evidenceCounts,
  readReviewer,
  useCoverageQuery,
  useStartMissingRuns,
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
  const evidence = useRunEvidenceQuery(runId).data;
  const start = useStartMissingRuns(systemId, sha);
  const items = gate.data?.coverage;
  if (!items || items.length === 0) return <RunVerdictPage />;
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
      />
      {start.error ? (
        <p className="run-verdict-body" role="alert">
          {t("ui.runVerdict.startFailed", { reason: start.error.message })}
          {start.error instanceof StartRunsError && start.error.traceCode
            ? " " +
              t("ui.runVerdict.traceCode", { code: start.error.traceCode })
            : null}
        </p>
      ) : null}
      <ProposalList plan={evidence?.run.plan} runId={runId} />
      <ReportMissLink
        href={APP_PATHS.systemMissNew(systemId) + "?sha=" + sha}
      />
    </>
  );
}
