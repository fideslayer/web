import { useState } from "react";
import type { TokenAttributeProfile } from "../../../api";
import { useTranslation } from "../../../i18n";
import { CapabilityRequestSummary } from "./CapabilityRequestSummary";

const READ_CAPABILITY = "read";
const WRITE_CAPABILITY = "write";

type CapabilityProfileCardProps = {
  profile: TokenAttributeProfile;
  isPending: boolean;
  isSuccess: boolean;
  error: Error | null;
  onSave: (requestedCapabilities: string[]) => Promise<void>;
};

export function CapabilityProfileCard({
  profile,
  isPending,
  isSuccess,
  error,
  onSave,
}: CapabilityProfileCardProps) {
  const { t } = useTranslation();
  const [requestedCapabilities, setRequestedCapabilities] = useState(
    profile.requested_capabilities,
  );
  const [confirming, setConfirming] = useState(false);
  const toggle = (capability: string) => {
    setRequestedCapabilities((current) =>
      current.includes(capability)
        ? current.filter((item) => item !== capability)
        : [...current, capability],
    );
  };
  const save = async () => {
    await onSave(requestedCapabilities);
    setConfirming(false);
  };

  return (
    <div className="settings-card">
      <div>
        <h3 id="requested-capabilities-title">
          {t("ui.tokenAccess.requestedTitle")}
        </h3>
        <p className="muted">{t("ui.tokenAccess.requestedDescription")}</p>
      </div>
      <div
        className="token-access-options"
        role="group"
        aria-labelledby="requested-capabilities-title"
      >
        <label className="settings-toggle-card">
          <span>
            <strong>{t("ui.tokenAccess.readLabel")}</strong>
            <small>{t("ui.tokenAccess.readDescription")}</small>
          </span>
          <input
            checked={requestedCapabilities.includes(READ_CAPABILITY)}
            type="checkbox"
            onChange={() => toggle(READ_CAPABILITY)}
          />
        </label>
        <label className="settings-toggle-card">
          <span>
            <strong>{t("ui.tokenAccess.writeLabel")}</strong>
            <small>
              {profile.can_request_write
                ? t("ui.tokenAccess.writeDescription")
                : t("ui.tokenAccess.writeUnavailable")}
            </small>
          </span>
          <input
            checked={requestedCapabilities.includes(WRITE_CAPABILITY)}
            disabled={!profile.can_request_write}
            type="checkbox"
            onChange={() => toggle(WRITE_CAPABILITY)}
          />
        </label>
      </div>
      {error ? (
        <p className="settings-error" role="alert">
          {error.message}
        </p>
      ) : null}
      {isSuccess ? (
        <p className="success" role="status">
          {t("ui.tokenAccess.saved")}
        </p>
      ) : null}
      {!confirming ? (
        <button
          className="use-in-run-link"
          type="button"
          onClick={() => setConfirming(true)}
        >
          {t("ui.tokenAccess.review")}
        </button>
      ) : (
        <div
          className="token-access-confirmation"
          role="alertdialog"
          aria-labelledby="token-access-confirmation-title"
          aria-describedby="token-access-confirmation-description"
        >
          <h4 id="token-access-confirmation-title">
            {t("ui.tokenAccess.confirmTitle")}
          </h4>
          <p id="token-access-confirmation-description">
            {t("ui.tokenAccess.confirmDescription")}
          </p>
          <CapabilityRequestSummary
            requestedCapabilities={requestedCapabilities}
          />
          <div className="settings-actions">
            <button
              className="secondary-button"
              disabled={isPending}
              type="button"
              onClick={() => setConfirming(false)}
            >
              {t("ui.tokenAccess.cancel")}
            </button>
            <button
              className="use-in-run-link"
              disabled={isPending}
              type="button"
              onClick={() => void save()}
            >
              {isPending
                ? t("ui.tokenAccess.saving")
                : t("ui.tokenAccess.confirm")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
