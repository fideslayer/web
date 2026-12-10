import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useTranslation } from "../../../../../../i18n";
import { APP_PATHS } from "../../../../../paths";
import { useRunEvidenceQuery } from "../../../../../queries/runDetails";
import {
  EnforcementOffMasthead,
  type CopyState,
} from "../../../enforcement-off/EnforcementOffMasthead";
import {
  findBugVideoUrl,
  liveLogLines,
  RUN_VERDICT_WORD,
  resolveRunVerdictState,
  type RunVerdictState,
  useGateVerdictQuery,
  verdictTone,
} from "./run-verdict-state";
import "./run-verdict-page.css";
import "./run-verdict-blocks.css";
export function RunVerdictPage() {
  const { t } = useTranslation();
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
  const word = state ? RUN_VERDICT_WORD[state] : "";
  const tone = verdictTone(state);
  const bugVideo =
    state === "no-go" ? findBugVideoUrl(evidence?.artifact_manifest) : null;
  const logLines = state === "running" ? liveLogLines(evidence) : [];
  const runHref = APP_PATHS.systemRun(systemId, runId);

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
      <EnforcementOffMasthead
        copyState={copyState}
        onCopy={() => void copyAgentPrompt()}
      />
      <div className="run-verdict-rule-heavy" />
      <div className="run-verdict-section-header">
        <span aria-hidden="true" className="run-verdict-rule-thin" />
        <span className="run-verdict-label run-verdict-muted">
          {t("ui.runVerdict.verdictLabel")}
        </span>
      </div>

      <h1
        className={`run-verdict-word run-verdict-word-${tone}`}
        id="run-verdict-title"
      >
        {word}
      </h1>
      <p className="run-verdict-subtitle">
        {t("ui.runVerdict.subtitleRun", { runId })}
      </p>

      {run?.confidence != null && (
        <div className="run-verdict-figure">
          <span className="run-verdict-figure-value">
            {Math.round(run.confidence * 100)}%
          </span>
          <span className="run-verdict-muted">
            {t("ui.runVerdict.confidence")}
          </span>
        </div>
      )}

      {state === "pending-review" && (
        <p className="run-verdict-body">
          {t("ui.runVerdict.pendingReviewBody")}
        </p>
      )}
      {state === "no-run" && (
        <p className="run-verdict-body">{t("ui.runVerdict.noRunBody")}</p>
      )}
      {state === "not-run-yet" && (
        <p className="run-verdict-body">{t("ui.runVerdict.notRunYetBody")}</p>
      )}
      {run?.review_note && (state === "go" || state === "no-go") ? (
        <p className="run-verdict-body">{run.review_note}</p>
      ) : null}

      {state === "running" && evidence ? (
        <ol
          className="run-verdict-progress"
          aria-label={t("ui.runVerdict.progressLabel")}
        >
          {evidence.run_progress.map((item) => (
            <li
              className={`run-verdict-step run-verdict-step-${item.state}`}
              key={item.phase}
            >
              {item.label}
            </li>
          ))}
        </ol>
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

      <Link className="run-verdict-action" href={runHref}>
        {t("ui.runVerdict.openRun")}
      </Link>
    </section>
  );
}
