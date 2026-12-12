import { useParams } from "next/navigation";
import { useWorkspaceContext } from "../../../../auth/workspace-context";
import { EnvironmentSettings } from "../../../../components/SettingsPage/EnvironmentSettings";
import "../../../../components/SettingsPage/settings-page.css";
import { SystemRunModelMap } from "../../../../components/SystemRunModel/SystemRunModelMap";
import { useTranslation } from "../../../../i18n";
import { newSystemFlowPath } from "../../../flow-navigation";
import { workspaceIdForRoute } from "../../../route-workspace";
import { useSystemQuery } from "../../../queries/workspaceData";

import { SystemAccessSettingsCard } from "./SystemAccessSettingsCard";
import { SystemApprovalSettingsCard } from "./SystemApprovalSettingsCard";
import { SystemDeleteSettingsCard } from "./SystemDeleteSettingsCard";
import { SystemEnforcementSettingsCard } from "./SystemEnforcementSettingsCard";
import { SystemIdentitySettingsCard } from "./SystemIdentitySettingsCard";
import { SystemSettingsResourceState } from "./SystemSettingsResourceState";
import { systemSettingsResourceState } from "./system-settings-resource-state";

export function SystemSettingsPage() {
  const { t } = useTranslation();
  const { selectedWorkspaceId, workspaces } = useWorkspaceContext();
  const {
    systemId: encodedSystemId,
    workspaceName,
    workspaceId: routeWorkspaceId,
  } = useParams<Record<string, string>>() ?? {};
  const systemId = decodeURIComponent(encodedSystemId ?? "");
  const workspaceId =
    routeWorkspaceId ??
    workspaceIdForRoute({
      selectedWorkspaceId,
      workspaceName,
      workspaces,
    });
  const systemQuery = useSystemQuery(systemId);
  const system = systemQuery.data;
  const resourceState = systemSettingsResourceState({
    hasSystem: Boolean(system),
    isError: systemQuery.isError,
    isPending: systemQuery.isPending,
  });

  if (resourceState !== "ready" || !system)
    return (
      <section
        className="settings-page"
        aria-labelledby="system-settings-title"
      >
        <div className="page-header">
          <p className="eyebrow">{t("ui.system.settingsEyebrow")}</p>
          <h2 id="system-settings-title">{t("ui.system.settingsTitle")}</h2>
          <p className="muted">{t("ui.system.settingsDescription")}</p>
        </div>
        <SystemSettingsResourceState
          isRetrying={systemQuery.isFetching}
          onRetry={() => void systemQuery.refetch()}
          state={resourceState === "ready" ? "missing" : resourceState}
        />
      </section>
    );

  return (
    <section className="settings-page" aria-labelledby="system-settings-title">
      <div className="page-header">
        <p className="eyebrow">{t("ui.system.settingsEyebrow")}</p>
        <h2 id="system-settings-title">{t("ui.system.settingsTitle")}</h2>
        <p className="muted">{t("ui.system.settingsDescription")}</p>
      </div>
      <SystemRunModelMap />
      <SystemIdentitySettingsCard isLoading={false} system={system} />
      <SystemApprovalSettingsCard system={system} />
      <SystemEnforcementSettingsCard system={system} />
      <SystemAccessSettingsCard systemId={system.id} />
      <EnvironmentSettings
        flowCreationPath={
          newSystemFlowPath(workspaceName, workspaceId, systemId) ?? undefined
        }
        systemId={systemId}
        systemName={system.name}
      />
      <SystemDeleteSettingsCard system={system} workspaceName={workspaceName} />
    </section>
  );
}
