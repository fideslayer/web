import { useId, useState, type ReactNode } from "react";
import { useTranslation } from "../../i18n";
import "./agent-prompt.css";

type CopyState = "idle" | "copied" | "failed";

// Same copy as the PR gate masthead; no new strings, the first-load JS budget has no room.

const LABEL_KEY = {
  idle: "ui.enforcementOff.copyPrompt",
  copied: "ui.enforcementOff.copied",
  failed: "ui.enforcementOff.copyFailed",
} as const;

// "Agent prompt" (Figma 78:27): copy button; hover or focus shows the preview popover.
export function AgentPrompt({
  preview,
  prompt,
}: {
  preview?: ReactNode;
  prompt: string;
}) {
  const { t } = useTranslation();
  const previewId = useId();
  const [copyState, setCopyState] = useState<CopyState>("idle");

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  return (
    <div className="agent-prompt">
      <button
        aria-describedby={preview ? previewId : undefined}
        className={`agent-prompt-button agent-prompt-${copyState}`}
        onClick={() => void copyPrompt()}
        type="button"
      >
        <span aria-hidden="true" className="agent-prompt-icon" />
        <span aria-live="polite">{t(LABEL_KEY[copyState])}</span>
      </button>
      {preview ? (
        <div className="agent-prompt-preview" id={previewId} role="tooltip">
          {preview}
        </div>
      ) : null}
    </div>
  );
}
