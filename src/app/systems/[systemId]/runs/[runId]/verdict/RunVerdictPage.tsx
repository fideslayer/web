import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useState } from "react";
import { APP_PATHS } from "../../../../../paths";
import { useRunEvidenceQuery } from "../../../../../queries/runDetails";
import { ActorName } from "../../../../../../components/ActorName/ActorName";
import { PhaseStrip } from "../../../../../../components/PhaseStrip/PhaseStrip";
import { AppHeader, type CopyState } from "../../../../../AppHeader/AppHeader";
import { useTranslation } from "../../../../../../i18n";
import { readEnforcementOffParams } from "../../../enforcement-off/enforcement-off-params";
import { withSearch } from "../report/flows/report-links";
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
  const [copyState, setCopyState] = useState<CopyState>("idle");

  const evidence = evidenceQuery.data;
  const run = evidence?.run;
  const isLoading = evidenceQuery.isPending && !evidenceQuery.isError;
  const state: RunVerdictState | null = isLoading
    ? null
    : evidenceQuery.isError && !evidence
      ? "no-run"
      : resolveRunVerdictState(run, gateQuery.data ?? null);
  const tone = verdictTone(state);
  const bugVideo =
    state === "no-go" ? findBugVideoUrl(evidence?.artifact_manifest) : null;
  const logLines = state === "running" ? liveLogLines(evidence) : [];
  const runHref = APP_PATHS.systemRun(systemId, runId);
  const search = useSearchParams()?.toString() ?? "";
  const reportPath = APP_PATHS.systemRunReport(systemId, runId);
  const { subtitle, body, action } = verdictLines(
    { state, runId, runHref, ...readEnforcementOffParams(useSearchParams()) },
    gateText,
    t,
  );

  async function copyAgentPrompt() {
    const prompt = t("ui.runVerdict.promptText", {
      runId,
      runUrl: `${globalThis.location.origin}${runHref}`,
    });
    try {
      await navigator.clipboard.writeText(prompt);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  return (
    <section
      className="run-verdict-page"
      aria-labelledby="run-verdict-title"
      aria-busy={isLoading}
    >
      <AppHeader copyState={copyState} onCopy={() => void copyAgentPrompt()} />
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
          <video controls preload="metadata" src={bugVideo} />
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
