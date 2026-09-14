import { useParams } from "next/navigation";
import { EnvironmentSettings } from "../../components/SettingsPage/EnvironmentSettings";
import { SystemRunModelMap } from "../../components/SystemRunModel/SystemRunModelMap";
import "../../components/SettingsPage/settings-page.css";
import { useTranslation } from "../../i18n";
import { useWorkspaceContext } from "../../auth/workspace-context";
import { APP_PATHS } from "../paths";
import { useSystemQuery } from "../queries/workspaceData";
import { workspaceIdForRoute } from "../route-workspace";
import { EnvironmentSystemResourceState } from "./EnvironmentSystemResourceState";
import { environmentSystemResourceState } from "./environment-system-resource-state";

export function EnvironmentsPage() {
  const { t } = useTranslation();
  const {
    systemId: encodedSystemId = "",
    workspaceName,
    workspaceId: routeWorkspaceId,
  } = useParams<Record<string, string>>() ?? {};
  const systemId = decodeURIComponent(encodedSystemId);
  const systemQuery = useSystemQuery(systemId);
  const system = systemQuery.data;
  const { selectedWorkspaceId, workspaces } = useWorkspaceContext();
  const workspaceId =
    routeWorkspaceId ??
    workspaceIdForRoute({
      selectedWorkspaceId,
      workspaceName,
      workspaces,
    });
  const resourceState = environmentSystemResourceState({
    hasSystem: Boolean(system),
    isError: systemQuery.isError,
    isPending: systemQuery.isPending,
  });
  return (
    <section className="settings-page" aria-labelledby="environments-title">
      <div className="page-header">
        <p className="eyebrow">{t("ui.environments.eyebrow")}</p>
        <h2 id="environments-title">{t("ui.environments.title")}</h2>
        <p className="muted">{t("ui.environments.description")}</p>
      </div>
      {resourceState !== "ready" || !system ? (
        <EnvironmentSystemResourceState
          isRetrying={systemQuery.isFetching}
          onRetry={() => void systemQuery.refetch()}
          state={resourceState === "ready" ? "missing" : resourceState}
        />
      ) : (
        <>
          <SystemRunModelMap />
          <EnvironmentSettings
            flowCreationPath={
              workspaceId
                ? APP_PATHS.newSystemFlow(workspaceId, systemId)
                : undefined
            }
            systemId={systemId}
            systemName={system.name}
          />
        </>
      )}
    </section>
  );
}
