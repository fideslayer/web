import { useParams, useSearchParams } from "next/navigation";
import { AppHeader } from "../../../../../../AppHeader/AppHeader";
import { useRunEvidenceQuery } from "../../../../../../queries/runDetails";
import { CoverageVerdict } from "../../../../../../../components/CoverageVerdict/CoverageVerdict";
import { ProposalList } from "./ProposalList";
import { ReportMissLink } from "../../../../../../../components/ReportMissLink/ReportMissLink";
import { APP_PATHS } from "../../../../../../paths";
import { useRunVerdictText } from "../run-verdict-state";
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
  // A pending gate is not a verdict. PENDING means the run ended and waits for review.
  const status = evidence?.run.status;
  const unfinished =
    gate.data?.status !== "pending"
      ? undefined
      : status === "initializing" || status === "running"
        ? "running"
        : "pending";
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
