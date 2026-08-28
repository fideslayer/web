import { Link, useParams } from "react-router-dom";
import { Alert, Button, Group, Loader, Stack, Text } from "@mantine/core";
import { APP_PATHS } from "../../paths";
import { useTranslation } from "../../../i18n";
import { useSystemQuery } from "../../queries/workspaceData";
import { SystemRunHistoryCard } from "./SystemRunHistoryCard";

export function SystemPage() {
  const { systemId = "", workspaceName } = useParams();
  const { t } = useTranslation();
  const decodedSystemId = decodeURIComponent(systemId);
  const systemQuery = useSystemQuery(decodedSystemId);

  return (
    <section className="system-page" aria-labelledby="system-page-title">
      <div className="page-header">
        <p className="eyebrow">{t("ui.system.pageEyebrow")}</p>
        <h2 id="system-page-title">
          {systemQuery.isPending
            ? t("ui.system.loading")
            : (systemQuery.data?.name ??
              decodedSystemId ??
              t("ui.system.pageEyebrow"))}
        </h2>
        <p className="muted">{t("ui.system.pageDescription")}</p>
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
          <div className="settings-card settings-link-card">
            <div>
              <h3>{t("ui.system.configuration")}</h3>
              <p className="muted">{t("ui.system.configurationDescription")}</p>
            </div>
            <Link
              className="use-in-run-link"
              // screenshot-policy: nonvisual-navigation-rewire
              to={
                workspaceName
                  ? APP_PATHS.workspaceSystemSettings(
                      workspaceName,
                      decodedSystemId,
                    )
                  : APP_PATHS.systemSettings(decodedSystemId)
              }
            >
              {t("ui.system.edit")}
            </Link>
          </div>
          <div className="settings-card settings-link-card">
            <div>
              <h3>{t("ui.system.environments")}</h3>
              <p className="muted">{t("ui.system.environmentsDescription")}</p>
            </div>
            <Link
              className="use-in-run-link"
              to={
                workspaceName
                  ? APP_PATHS.workspaceSystemEnvironments(
                      workspaceName,
                      decodedSystemId,
                    )
                  : APP_PATHS.systemEnvironments(decodedSystemId)
              }
            >
              {t("ui.system.createEnvironment")}
            </Link>
          </div>
          <div className="settings-card settings-link-card">
            <div>
              <h3>{t("ui.system.runsTitle")}</h3>
              <p className="muted">{t("ui.system.runsDescription")}</p>
            </div>
            <Link
              className="use-in-run-link"
              // prettier-ignore
              to={workspaceName ? APP_PATHS.workspaceSystemRuns(workspaceName, decodedSystemId) : APP_PATHS.systemRuns(decodedSystemId)}
            >
              {t("ui.system.runsTitle")}
            </Link>
          </div>
          <SystemRunHistoryCard
            systemId={decodedSystemId}
            workspaceName={workspaceName}
          />
          <div className="settings-card settings-link-card">
            <div>
              <h3>{t("ui.systemsOverview.flows")}</h3>
              <p className="muted">{t("ui.system.pageDescription")}</p>
            </div>
            <Link
              className="use-in-run-link"
              to={
                workspaceName
                  ? APP_PATHS.workspaceSystemFlows(
                      workspaceName,
                      decodedSystemId,
                    )
                  : APP_PATHS.systemFlows(decodedSystemId)
              }
            >
              {t("ui.systemsOverview.flows")}
            </Link>
          </div>
          <div className="settings-card settings-link-card">
            <div>
              <h3>{t("ui.workspaceReports.title")}</h3>
              <p className="muted">{t("ui.workspaceReports.description")}</p>
            </div>
            <Link
              className="use-in-run-link"
              to={
                workspaceName
                  ? APP_PATHS.workspaceSystemReports(
                      workspaceName,
                      decodedSystemId,
                    )
                  : APP_PATHS.systemReports(decodedSystemId)
              }
            >
              {t("ui.workspaceReports.title")}
            </Link>
          </div>
        </>
      ) : null}
    </section>
  );
}
