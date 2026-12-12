import { useTranslation } from "../../../../i18n";

import "./enforcement-off-masthead.css";

export type CopyState = "idle" | "copied" | "failed";

type EnforcementOffMastheadProperties = {
  copyState: CopyState;
  onCopy: () => void;
};

export function EnforcementOffMasthead({
  copyState,
  onCopy,
}: EnforcementOffMastheadProperties) {
  const { t } = useTranslation();

  return (
    <header className="enforcement-off-masthead">
      <div className="enforcement-off-brand">
        <span
          aria-hidden="true"
          className="enforcement-off-icon enforcement-off-icon-logo"
        />
        <span className="enforcement-off-label">
          {t("ui.enforcementOff.brand")}
        </span>
      </div>
      <span className="enforcement-off-label enforcement-off-muted">
        {t("ui.enforcementOff.mastheadLabel")}
      </span>
      <div className="enforcement-off-copy-group">
        <button className="enforcement-off-copy" onClick={onCopy} type="button">
          <span
            aria-hidden="true"
            className="enforcement-off-icon enforcement-off-icon-copy"
          />
          <span className="enforcement-off-label">
            {t("ui.enforcementOff.copyPrompt")}
          </span>
        </button>
        <span aria-live="polite" className="enforcement-off-copy-status">
          {copyState === "copied"
            ? t("ui.enforcementOff.copied")
            : copyState === "failed"
              ? t("ui.enforcementOff.copyFailed")
              : ""}
        </span>
      </div>
    </header>
  );
}
