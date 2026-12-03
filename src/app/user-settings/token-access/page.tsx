import { useEffect, useState } from "react";
import type { TokenAttributeProfile } from "../../../api";
import { useTranslation } from "../../../i18n";
import {
  useTokenAttributeProfileQuery,
  useUpdateTokenAttributeProfileMutation,
} from "../../queries/token-attribute-profile";
import "../../../components/SettingsPage/settings-page.css";
import { CapabilityProfileCard } from "./capability-profile-card";
import { TokenAccessResourceState } from "./TokenAccessResourceState";
import { tokenAccessResourceState } from "./token-access-resource-state";

export function TokenAccessPage() {
  const { t } = useTranslation();
  const profileQuery = useTokenAttributeProfileQuery();
  const updateProfile = useUpdateTokenAttributeProfileMutation();
  const [confirmedProfile, setConfirmedProfile] =
    useState<TokenAttributeProfile | null>(null);
  const resourceState = tokenAccessResourceState(profileQuery);

  useEffect(() => {
    setConfirmedProfile(profileQuery.data ?? null);
  }, [profileQuery.data]);

  if (resourceState !== "ready" || !confirmedProfile) {
    return (
      <section className="settings-page" aria-labelledby="token-access-title">
        <div className="page-header">
          <p className="eyebrow">{t("ui.tokenAccess.eyebrow")}</p>
          <h2 id="token-access-title">{t("ui.tokenAccess.title")}</h2>
          <p className="muted">{t("ui.tokenAccess.description")}</p>
        </div>
        <TokenAccessResourceState
          isRetrying={profileQuery.isFetching}
          onRetry={() => void profileQuery.refetch()}
          state={resourceState === "ready" ? "unavailable" : resourceState}
        />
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
  const { locale, t } = useTranslation();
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
            updatedAt: new Intl.DateTimeFormat(locale, {
              dateStyle: "medium",
              timeStyle: "short",
            }).format(new Date(profile.updated_at)),
          })}
        </p>
      ) : null}
    </div>
  );
}
