import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  fill,
  useRunVerdictCopy,
} from "../../../../../../components/RunVerdict/run-verdict-copy";
import { APP_PATHS } from "../../../../../paths";
import { useRunEvidenceQuery } from "../../../../../queries/runDetails";
import {
  EnforcementOffMasthead,
  type CopyState,
} from "../../../enforcement-off/EnforcementOffMasthead";
import { readEnforcementOffParams } from "../../../enforcement-off/enforcement-off-params";
import {
  findBugVideoUrl,
  liveLogLines,
  RUN_VERDICT_WORD,
  verdictLinks,
  runningFacts,
  runningSteps,
  resolveRunVerdictState,
  type RunVerdictState,
} from "./run-verdict-state";
import { RunVerdictRunning } from "../../../../../../components/RunVerdictRunning/RunVerdictRunning";
import { CopyPromptPopover } from "../../../../../../components/CopyPromptPopover/CopyPromptPopover";
import "./run-verdict-page.css";
import "./run-verdict-blocks.css";

export function RunVerdictPage() {
  const copy = useRunVerdictCopy();
  const parameters = useParams<Record<string, string>>() ?? {};
  const systemId = decodeURIComponent(parameters.systemId ?? "");
  const runId = decodeURIComponent(parameters.runId ?? "");
  const evidenceQuery = useRunEvidenceQuery(runId);
  const [copyState, setCopyState] = useState<CopyState>("idle");

  const evidence = evidenceQuery.data;
  const run = evidence?.run;
  const isLoading = evidenceQuery.isPending && !evidenceQuery.isError;
  const state: RunVerdictState | null = isLoading
    ? null
    : evidenceQuery.isError
      ? "no-run"
      : resolveRunVerdictState(run);
  const word = state ? RUN_VERDICT_WORD[state] : "";
  const tone =
    state === "go" || state === "no-go" || state === "running"
      ? state
      : "neutral";
  const bugVideo =
    state === "no-go" ? findBugVideoUrl(evidence?.artifact_manifest) : null;
  const runHref = APP_PATHS.systemRun(systemId, runId);
  const query = readEnforcementOffParams(useSearchParams());
  const links = verdictLinks(systemId, runId, query);
  const runUrl = globalThis.location.origin + runHref;
  const prompt = fill(copy.runVerdict.promptText, { runId, runUrl });
  async function copyAgentPrompt() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  return (
    <section className="run-verdict-page" aria-labelledby="run-verdict-title">
      <EnforcementOffMasthead
        copyState={copyState}
        onCopy={() => void copyAgentPrompt()}
        promptPreview={
          <CopyPromptPopover prompt={prompt} query={query} runId={runId} />
        }
      />
      <div className="run-verdict-rule-heavy" />
      <div className="run-verdict-section-header">
        <span aria-hidden="true" className="run-verdict-rule-thin" />
        <span className="run-verdict-label run-verdict-muted">
          {copy.runVerdict.verdictLabel}
        </span>
      </div>

      <h1
        className={`run-verdict-word run-verdict-word-${tone}`}
        id="run-verdict-title"
      >
        {word}
      </h1>
      <p className="run-verdict-subtitle">
        {fill(copy.runVerdict.subtitleRun, { runId })}
      </p>

      {run?.confidence != null && (
        <div className="run-verdict-figure">
          <span className="run-verdict-figure-value">
            {Math.round(run.confidence * 100)}%
          </span>
          <span className="run-verdict-muted">
            {copy.runVerdict.confidence}
          </span>
        </div>
      )}

      {state === "pending-review" && (
        <p className="run-verdict-body">{copy.runVerdict.pendingReviewBody}</p>
      )}
      {state === "no-run" && (
        <p className="run-verdict-body">{copy.runVerdict.noRunBody}</p>
      )}
      {state === "not-run-yet" && (
        <p className="run-verdict-body">{copy.runVerdict.notRunYetBody}</p>
      )}
      {run?.review_note && (state === "go" || state === "no-go") ? (
        <p className="run-verdict-body">{run.review_note}</p>
      ) : null}

      {state === "running" && evidence ? (
        <RunVerdictRunning
          {...runningFacts(evidence, new Date())}
          logLines={liveLogLines(evidence, 8)}
          runId={runId}
          steps={runningSteps(evidence)}
        />
      ) : null}
      {bugVideo ? (
        <figure className="run-verdict-video">
          <video controls preload="metadata" src={bugVideo} />
          <figcaption className="run-verdict-muted">
            {copy.runVerdict.bugVideoCaption}
          </figcaption>
        </figure>
      ) : null}

      <Link className="run-verdict-action" href={runHref}>
        {copy.runVerdict.openRun}
      </Link>
      <nav aria-label={copy.links.label}>
        <Link href={links.report}>{copy.links.report}</Link>
        {links.notApplicable && (
          <>
            {" · "}
            <Link href={links.notApplicable}>{copy.links.notApplicable}</Link>
          </>
        )}
      </nav>
    </section>
  );
}
