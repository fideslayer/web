import { useParams } from "next/navigation";
import { EnvironmentSettings } from "../../components/SettingsPage/EnvironmentSettings";
import "../../components/SettingsPage/settings-page-styles/settings-page.css";
import { useTranslation } from "../../i18n";
import { useSystemQuery } from "../queries/workspaceData";
import { EnvironmentSystemResourceState } from "./EnvironmentSystemResourceState";
import { environmentSystemResourceState } from "./environment-system-resource-state";

/** Without a System, this page edits the shared list; with one, that System's own list. */
export function EnvironmentsPage() {
  const { t } = useTranslation();
  const { systemId: encodedSystemId = "" } =
    useParams<Record<string, string>>() ?? {};
  const systemId = decodeURIComponent(encodedSystemId);
  return (
    <section className="settings-page" aria-labelledby="environments-title">
      <div className="page-header">
        <p className="eyebrow">{t("ui.environments.eyebrow")}</p>
        <h2 id="environments-title">{t("ui.environments.title")}</h2>
        <p className="muted">{t("ui.environments.description")}</p>
      </div>
      {systemId ? (
        <SystemEnvironments systemId={systemId} />
      ) : (
        <EnvironmentSettings managementOnly />
      )}
    </section>
  );
}

function SystemEnvironments({ systemId }: { systemId: string }) {
  const systemQuery = useSystemQuery(systemId);
  const system = systemQuery.data;
  const resourceState = environmentSystemResourceState({
    hasSystem: Boolean(system),
    isError: systemQuery.isError,
    isPending: systemQuery.isPending,
  });
  if (resourceState !== "ready" || !system) {
    return (
      <EnvironmentSystemResourceState
        isRetrying={systemQuery.isFetching}
        onRetry={() => void systemQuery.refetch()}
        state={resourceState === "ready" ? "missing" : resourceState}
      />
    );
  }
  return <EnvironmentSettings managementOnly systemId={systemId} />;
}
