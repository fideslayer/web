import { useState } from "react";

import { useRunVerdictText } from "../../app/systems/[systemId]/runs/[runId]/verdict/run-verdict-state";
import "../../app/systems/[systemId]/runs/[runId]/verdict/styles/run-verdict-page.css";
import "../../app/systems/[systemId]/runs/[runId]/verdict/styles/run-verdict-blocks.css";
import "./RunVerdict.css";

/** Body longer than this gets a "Show full reason" toggle. */
const LONG_REASON_LENGTH = 280;

/**
 * Splits a recorded reason into a title and a body. The title is the first
 * sentence. A reason without a sentence end is all title.
 */
export function splitReason(reason: string): { title: string; body: string } {
  const text = reason.trim();
  const end = text.search(/[.!?](\s|$)/);
  if (end === -1) return { title: text, body: "" };
  return { title: text.slice(0, end + 1), body: text.slice(end + 1).trim() };
}

export type NotApplicableVerdictProperties = {
  reason: string;
  repository: string;
  pr: string;
  sha: string;
  pullRequestUrl: string;
};

export function NotApplicableVerdict({
  reason,
  repository,
  pr,
  sha,
  pullRequestUrl,
}: NotApplicableVerdictProperties) {
  const t = useRunVerdictText();
  const [expanded, setExpanded] = useState(false);
  const { title, body } = splitReason(reason);
  const showToggle = body.length > LONG_REASON_LENGTH;

  return (
    <section
      className="run-verdict-component"
      aria-labelledby="not-applicable-title"
    >
      <h1
        className="run-verdict-word run-verdict-word-go run-verdict-word-not-applicable"
        id="not-applicable-title"
      >
        {t("ui.notApplicable.verdictWord")}
      </h1>
      <p className="run-verdict-subtitle">
        {t("ui.notApplicable.subtitle", {
          repository,
          pr,
          sha: sha.slice(0, 7),
        })}
      </p>
      <div className="run-verdict-reason">
        <div className="run-verdict-section-header">
          <span aria-hidden="true" className="run-verdict-rule-thin" />
          <span className="run-verdict-label run-verdict-muted">
            {t("ui.notApplicable.reasonLabel")}
          </span>
        </div>
        <p className="run-verdict-reason-title">{title}</p>
        {body && (
          <p
            className={`run-verdict-reason-body${expanded || !showToggle ? "" : " is-clamped"}`}
          >
            {body}
          </p>
        )}
        {showToggle && (
          <button
            className="run-verdict-link"
            onClick={() => setExpanded(!expanded)}
            type="button"
          >
            {expanded
              ? t("ui.notApplicable.showLess")
              : t("ui.notApplicable.showFull")}
          </button>
        )}
      </div>
      <a
        className="run-verdict-action"
        href={pullRequestUrl}
        rel="noreferrer"
        target="_blank"
      >
        {t("ui.notApplicable.openPullRequest")}
      </a>
    </section>
  );
}
