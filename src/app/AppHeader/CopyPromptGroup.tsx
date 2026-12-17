import { useEffect, useId, useState, type ReactNode } from "react";
import { useTranslation } from "../../i18n";

export type CopyState = "idle" | "copied" | "failed";

// Copy agent prompt button and its hover/focus preview (Figma A5, 95:1129).
// The preview follows WCAG 1.4.13: hoverable, persistent, dismissable with Escape.
export function CopyPromptGroup({
  copyState,
  onCopy,
  promptPreview,
}: {
  copyState: CopyState;
  onCopy: () => void;
  promptPreview?: ReactNode;
}) {
  const { t } = useTranslation();
  const previewId = useId();
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!promptPreview) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDismissed(true);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [promptPreview]);

  return (
    <div
      className="app-header-copy-group"
      data-preview-dismissed={dismissed || undefined}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setDismissed(false);
      }}
      onPointerLeave={(e) => {
        if (!e.currentTarget.contains(document.activeElement)) {
          setDismissed(false);
        }
      }}
    >
      <span aria-live="polite" className="app-header-copy-status">
        {copyState === "copied"
          ? t("ui.enforcementOff.copied")
          : copyState === "failed"
            ? t("ui.enforcementOff.copyFailed")
            : ""}
      </span>
      <button
        aria-describedby={promptPreview ? previewId : undefined}
        aria-label={t("ui.enforcementOff.copyPrompt")}
        className="app-header-copy"
        onClick={onCopy}
        type="button"
      >
        <span
          aria-hidden="true"
          className="enforcement-off-icon enforcement-off-icon-copy"
        />
        <span className="enforcement-off-label">
          {t("ui.enforcementOff.copyPrompt")}
        </span>
      </button>
      {promptPreview ? (
        <div className="app-header-copy-preview" id={previewId} role="tooltip">
          {promptPreview}
        </div>
      ) : null}
    </div>
  );
}
