import { useParams } from "react-router-dom";
import { Alert, Button, Group, Loader, Stack, Text } from "@mantine/core";
import { EnvironmentSettings } from "../../components/SettingsPage/EnvironmentSettings";
import { SystemRunModelMap } from "../../components/SystemRunModel/SystemRunModelMap";
import "../../components/SettingsPage/settings-page.css";
import { useTranslation } from "../../i18n";
import { useWorkspaceContext } from "../../auth/workspace-context";
import { APP_PATHS } from "../paths";
import { useSystemQuery } from "../queries/workspaceData";
import { workspaceIdForRoute } from "../route-workspace";

export function EnvironmentsPage() {
  const { t } = useTranslation();
  const { systemId: encodedSystemId = "", workspaceName } = useParams();
  const systemId = decodeURIComponent(encodedSystemId);
  const systemQuery = useSystemQuery(systemId);
  const systemName = systemQuery.data?.name ?? systemId;
  const { selectedWorkspaceId, workspaces } = useWorkspaceContext();
  const workspaceId = workspaceIdForRoute({
    selectedWorkspaceId,
    workspaceName,
    workspaces,
  });
  return (
    <section className="settings-page" aria-labelledby="environments-title">
      <div className="page-header">
        <p className="eyebrow">{t("ui.environments.eyebrow")}</p>
        <h2 id="environments-title">{t("ui.environments.title")}</h2>
        <p className="muted">{t("ui.environments.description")}</p>
      </div>
      {systemQuery.isPending ? (
        <Group aria-live="polite" gap="xs">
          <Loader size="sm" />
          <Text c="dimmed">{t("ui.system.loading")}</Text>
        </Group>
      ) : null}
      {systemQuery.isError ? (
        <Alert color="red" role="alert" title={t("ui.system.loadFailed")}>
          <Stack align="flex-start" gap="xs">
            <Text>{t("ui.system.loadFailedDescription")}</Text>
            <Button onClick={() => void systemQuery.refetch()} variant="light">
              {t("ui.system.retry")}
            </Button>
          </Stack>
        </Alert>
      ) : null}
      {!systemQuery.isPending && !systemQuery.isError ? (
        <>
          <SystemRunModelMap />
          <EnvironmentSettings
            flowCreationPath={
              workspaceId
                ? APP_PATHS.newSystemFlow(workspaceId, systemId)
                : undefined
            }
            systemId={systemId}
            systemName={systemName}
          />
        </>
      ) : null}
    </section>
  );
}
