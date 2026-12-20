import { useArtifactSource } from "../../../../../../artifact-access";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { APP_PATHS } from "../../../../../paths";
import { useRunEvidenceQuery } from "../../../../../queries/runDetails";
import { ActorName } from "../../../../../../components/ActorName/ActorName";
import { PhaseStrip } from "../../../../../../components/PhaseStrip/PhaseStrip";
import { useTranslation } from "../../../../../../i18n";
import { readEnforcementOffParams } from "../../../enforcement-off/enforcement-off-params";
import { withSearch } from "../report/flows/report-links";
import { useRunReportQuery } from "../report/query/run-report-query";
import { flowCounts, verdictCounts } from "./counts/verdict-counts";
import { VerdictFigures } from "./counts/VerdictFigures";
import {
  findBugVideoUrl,
  liveLogLines,
  RUN_VERDICT_WORD,
  resolveRunVerdictState,
  type RunVerdictState,
  useGateVerdictQuery,
  useRunVerdictText,
  verdictTone,
  withCompletePhase,
} from "./run-verdict-state";
import { verdictLines } from "./verdict-lines";
import { VerdictHeader } from "./header/VerdictHeader";
import "./run-verdict-page.css";
import "./run-verdict-blocks.css";
export function RunVerdictPage() {
  const t = useRunVerdictText();
  const { t: gateText } = useTranslation();
  const parameters = useParams<Record<string, string>>() ?? {};
  const systemId = decodeURIComponent(parameters.systemId ?? "");
  const runId = decodeURIComponent(parameters.runId ?? "");
  const evidenceQuery = useRunEvidenceQuery(runId);
  const gateQuery = useGateVerdictQuery(systemId);

  const evidence = evidenceQuery.data;
  const run = evidence?.run;
  const isLoading = evidenceQuery.isPending && !evidenceQuery.isError;
  const state: RunVerdictState | null = isLoading
    ? null
    : evidenceQuery.isError && !evidence
      ? "no-run"
      : resolveRunVerdictState(run, gateQuery.data ?? null);
  const tone = verdictTone(state);
  const reportQuery = useRunReportQuery(runId, state === "no-go");
  const counts = state === "no-go" ? verdictCounts(reportQuery.data) : null;
  const bugVideo =
    state === "no-go" ? findBugVideoUrl(evidence?.artifact_manifest) : null;
  const logLines = state === "running" ? liveLogLines(evidence) : [];
  const runHref = APP_PATHS.systemRun(systemId, runId);
  const search = useSearchParams()?.toString() ?? "";
  const reportPath = APP_PATHS.systemRunReport(systemId, runId);
  const { subtitle, body, action } = verdictLines(
    {
      state,
      runId,
      runHref,
      flowCounts: counts && flowCounts(counts),
      ...readEnforcementOffParams(useSearchParams()),
    },
    gateText,
    t,
  );

  return (
    <section
      className="run-verdict-page"
      aria-labelledby="run-verdict-title"
      aria-busy={isLoading}
    >
      <VerdictHeader runHref={runHref} runId={runId} target={subtitle} />
      <div className="run-verdict-rule-heavy" />
      <div className="run-verdict-section-header">
        <span aria-hidden="true" className="run-verdict-rule-thin" />
        <span className="run-verdict-label">
          {t("ui.runVerdict.verdictLabel")}
        </span>
      </div>
      <h1
        className={`run-verdict-word run-verdict-word-${tone}`}
        id="run-verdict-title"
      >
        {state ? RUN_VERDICT_WORD[state] : ""}
      </h1>
      <p className="run-verdict-subtitle">{subtitle}</p>
      {counts || (state === "no-go" && reportQuery.isPending) ? (
        <VerdictFigures counts={counts} />
      ) : null}
      {state === "go" && evidence?.reviewed_display_name ? (
        <div className="run-verdict-figure">
          <ActorName
            name={evidence.reviewed_display_name}
            via={evidence.reviewed_via}
          />
          <span className="run-verdict-muted">
            {gateText("ui.enforcementOff.approvedBy")}
          </span>
        </div>
      ) : null}
      {body ? <p className="run-verdict-body">{body}</p> : null}
      {run?.review_note && (state === "go" || state === "no-go") ? (
        <p className="run-verdict-body">{run.review_note}</p>
      ) : null}
      {state === "running" && evidence ? (
        <PhaseStrip
          label={t("ui.runVerdict.progressLabel")}
          phases={withCompletePhase(
            evidence.run_progress,
            run?.status,
            t("ui.runVerdict.phaseComplete"),
          )}
        />
      ) : null}
      {logLines.length > 0 && (
        <pre
          className="run-verdict-log"
          aria-label={t("ui.runVerdict.liveLogLabel")}
        >
          {logLines.join("\n")}
        </pre>
      )}
      {bugVideo ? (
        <figure className="run-verdict-video">
          <BugVideo src={bugVideo} />
          <figcaption className="run-verdict-muted">
            {t("ui.runVerdict.bugVideoCaption")}
          </figcaption>
        </figure>
      ) : null}
      <div className="run-verdict-actions">
        <Link
          className={`run-verdict-action run-verdict-action-${tone} run-verdict-action-${action.icon}`}
          href={action.href}
        >
          {action.label}
        </Link>
        {state === "go" || state === "no-go" ? (
          <Link
            className={`run-verdict-action run-verdict-action-${tone} run-verdict-action-forward`}
            href={withSearch(reportPath, search)}
          >
            {t("ui.runVerdict.seeRunReport")}
          </Link>
        ) : null}
      </div>
    </section>
  );
}

// Videos cannot send the scoped token, so the registry artifact loads as a blob.
function BugVideo({ src }: { src: string }) {
  const source = useArtifactSource(src);
  return source ? <video controls preload="metadata" src={source} /> : null;
}
