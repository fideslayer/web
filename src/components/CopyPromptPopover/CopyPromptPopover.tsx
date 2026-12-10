import { useRunVerdictCopy } from "../RunVerdict/run-verdict-copy";
import "./CopyPromptPopover.css";

export type CopyPromptPopoverProperties = {
  /** The agent prompt that the Copy agent prompt button copies. */
  prompt: string;
  runId: string;
  /** Pull request query of the verdict link. Without a pull request the run id is the target. */
  query: { repository: string; pr: string; sha: string };
};

/** Preview of the agent prompt that the Copy agent prompt button copies. Shown on hover inside `.copy-prompt-wrap`. */
export function CopyPromptPopover({
  prompt,
  runId,
  query,
}: CopyPromptPopoverProperties) {
  const copy = useRunVerdictCopy();
  const target =
    query.repository && query.pr
      ? `${query.repository} · PR #${query.pr} · ${query.sha.slice(0, 7)}`
      : runId;

  return (
    <div className="copy-prompt-popover" role="tooltip">
      <p className="copy-prompt-label">{copy.copyPrompt.goalLabel}</p>
      <p className="copy-prompt-text">{copy.copyPrompt.goal}</p>
      <hr className="copy-prompt-rule" />
      <p className="copy-prompt-label">{copy.copyPrompt.promptLabel}</p>
      <p className="copy-prompt-mono">{prompt}</p>
      <p className="copy-prompt-text">{target}</p>
      <p className="copy-prompt-muted">{copy.copyPrompt.copyHint}</p>
    </div>
  );
}
