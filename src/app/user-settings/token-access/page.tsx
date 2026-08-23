import { useEffect, useState } from "react";
import type { TokenAttributeProfile } from "../../../api";
import { useTranslation } from "../../../i18n";
import {
  useTokenAttributeProfileQuery,
  useUpdateTokenAttributeProfileMutation,
} from "../../queries/token-attribute-profile";
import "../../../components/SettingsPage/settings-page.css";
import { CapabilityProfileCard } from "./capability-profile-card";

export function TokenAccessPage() {
  const { t } = useTranslation();
  const profileQuery = useTokenAttributeProfileQuery();
  const updateProfile = useUpdateTokenAttributeProfileMutation();
  const [confirmedProfile, setConfirmedProfile] =
    useState<TokenAttributeProfile | null>(null);

  useEffect(() => {
    setConfirmedProfile(profileQuery.data ?? null);
  }, [profileQuery.data]);

  if (profileQuery.isPending) {
    return <p className="muted">{t("ui.tokenAccess.loading")}</p>;
  }
  if (profileQuery.isError || !confirmedProfile) {
    return (
      <section className="settings-page" aria-labelledby="token-access-title">
        <h2 id="token-access-title">{t("ui.tokenAccess.title")}</h2>
        <p className="settings-error" role="alert">
          {profileQuery.error instanceof Error
            ? profileQuery.error.message
            : t("ui.tokenAccess.loadError")}
        </p>
        <button
          className="secondary-button"
          type="button"
          onClick={() => void profileQuery.refetch()}
        >
          {t("ui.tokenAccess.retry")}
        </button>
      </section>
    );
  }

  const save = async (requestedCapabilities: string[]) => {
    try {
      await updateProfile.mutateAsync(requestedCapabilities);
    } catch {
      // Mutation state renders the accessible error.
    }
  };

  return (
    <section className="settings-page" aria-labelledby="token-access-title">
      <div className="page-header">
        <p className="eyebrow">{t("ui.tokenAccess.eyebrow")}</p>
        <h2 id="token-access-title">{t("ui.tokenAccess.title")}</h2>
        <p className="muted">{t("ui.tokenAccess.description")}</p>
      </div>
      <CapabilityProfileCard
        error={
          updateProfile.error instanceof Error ? updateProfile.error : null
        }
        isPending={updateProfile.isPending}
        isSuccess={updateProfile.isSuccess}
        profile={confirmedProfile}
        onSave={save}
      />
      <EffectiveCapabilities profile={confirmedProfile} />
    </section>
  );
}

function EffectiveCapabilities({
  profile,
}: {
  profile: TokenAttributeProfile;
}) {
  const { t } = useTranslation();
  return (
    <div className="settings-card">
      <div>
        <h3>{t("ui.tokenAccess.effectiveTitle")}</h3>
        <p className="muted">{t("ui.tokenAccess.effectiveDescription")}</p>
      </div>
      <p className="token-access-capabilities">
        {profile.effective_capabilities.join(", ") || t("ui.tokenAccess.none")}
      </p>
      {profile.updated_at ? (
        <p className="muted">
          {t("ui.tokenAccess.updatedAt", {
            updatedAt: new Intl.DateTimeFormat(undefined, {
              dateStyle: "medium",
              timeStyle: "short",
            }).format(new Date(profile.updated_at)),
          })}
        </p>
      ) : null}
    </div>
  );
}
