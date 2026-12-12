import { useEffect, useRef } from "react";
import { useTranslation } from "../../../i18n";
import { CapabilityRequestSummary } from "./CapabilityRequestSummary";

type CapabilityProfileConfirmationProperties = {
  isPending: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  requestedCapabilities: string[];
};

export function CapabilityProfileConfirmation({
  isPending,
  onCancel,
  onConfirm,
  requestedCapabilities,
}: CapabilityProfileConfirmationProperties) {
  const { t } = useTranslation();
  const confirmationReference = useRef<HTMLDivElement>(null);

  useEffect(() => {
    confirmationReference.current?.focus();
  }, []);

  return (
    <div
      aria-describedby="token-access-confirmation-description"
      aria-labelledby="token-access-confirmation-title"
      className="token-access-confirmation"
      ref={confirmationReference}
      role="alertdialog"
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !isPending) onCancel();
      }}
    >
      <h4 id="token-access-confirmation-title">
        {t("ui.tokenAccess.confirmTitle")}
      </h4>
      <p id="token-access-confirmation-description">
        {t("ui.tokenAccess.confirmDescription")}
      </p>
      <CapabilityRequestSummary requestedCapabilities={requestedCapabilities} />
      <div className="settings-actions">
        <button
          className="secondary-button"
          disabled={isPending}
          type="button"
          onClick={onCancel}
        >
          {t("ui.tokenAccess.cancel")}
        </button>
        <button
          className="use-in-run-link"
          disabled={isPending}
          type="button"
          onClick={onConfirm}
        >
          {isPending ? t("ui.tokenAccess.saving") : t("ui.tokenAccess.confirm")}
        </button>
      </div>
    </div>
  );
}
