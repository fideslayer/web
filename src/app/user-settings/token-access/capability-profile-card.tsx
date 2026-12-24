import { Button } from "@mantine/core";
import { useRef, useState } from "react";
import type { TokenAttributeProfile } from "../../../api";
import { useTranslation } from "../../../i18n";
import { CapabilityProfileConfirmation } from "./capability-profile-confirmation";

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
  const reviewButtonReference = useRef<HTMLButtonElement>(null);

  const closeConfirmation = () => {
    setConfirming(false);
    globalThis.requestAnimationFrame(() =>
      reviewButtonReference.current?.focus(),
    );
  };

  const toggle = (capability: string) => {
    setRequestedCapabilities((current) =>
      current.includes(capability)
        ? current.filter((item) => item !== capability)
        : [...current, capability],
    );
  };
  const save = async () => {
    try {
      await onSave(requestedCapabilities);
      closeConfirmation();
    } catch {
      // The parent mutation state renders the accessible error and leaves retry in context.
    }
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
        <Button
          ref={reviewButtonReference}
          type="button"
          onClick={() => setConfirming(true)}
        >
          {t("ui.tokenAccess.review")}
        </Button>
      ) : (
        <CapabilityProfileConfirmation
          isPending={isPending}
          onCancel={closeConfirmation}
          onConfirm={() => void save()}
          requestedCapabilities={requestedCapabilities}
        />
      )}
    </div>
  );
}
