import {
  Alert,
  Button,
  Group,
  Loader,
  Paper,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { Link, useParams } from "react-router-dom";
import { useWorkspaceContext } from "../../../../auth/workspace-context";
import { useTranslation } from "../../../../i18n";
import { APP_PATHS } from "../../../paths";
import { useSystemReportsQuery } from "../../../queries/flowsAndRuns";

export function SystemReportsPage() {
  const { t } = useTranslation();
  const decodedSystemId = decodeURIComponent(useParams().systemId ?? "");
  const { selectedWorkspaceId } = useWorkspaceContext();
  const reportsQuery = useSystemReportsQuery(decodedSystemId);
  const reports = reportsQuery.data ?? [];
  const newFlowPath = selectedWorkspaceId
    ? APP_PATHS.newSystemFlow(selectedWorkspaceId, decodedSystemId)
    : null;

  return (
    <section className="reports-page" aria-labelledby="system-reports-title">
      <Stack className="page-header" gap="xs">
        <p className="eyebrow">{t("ui.system.pageEyebrow")}</p>
        <Title id="system-reports-title" order={2}>
          {t("ui.system.reportsTitle")}
        </Title>
        <Text>{t("ui.system.reportsDescription")}</Text>
        {newFlowPath ? (
          <Button component={Link} to={newFlowPath}>
            {t("ui.system.reportsCreateFlow")}
          </Button>
        ) : null}
      </Stack>
      {reportsQuery.isPending ? (
        <Group aria-live="polite" gap="xs">
          <Loader size="sm" />
          <Text c="dimmed">{t("ui.system.reportsLoading")}</Text>
        </Group>
      ) : null}
      {reportsQuery.isError ? (
        <Alert
          color="red"
          role="alert"
          title={t("ui.system.reportsLoadFailed")}
        >
          <Stack align="flex-start" gap="xs">
            <Text>{t("ui.system.reportsLoadFailedDescription")}</Text>
            <Button onClick={() => void reportsQuery.refetch()} variant="light">
              {t("ui.system.reportsRetry")}
            </Button>
          </Stack>
        </Alert>
      ) : null}
      {!reportsQuery.isPending && !reportsQuery.isError && reports.length ? (
        <ul className="report-registry-list">
          {reports.map((report) => (
            <li key={report.id}>
              <Paper withBorder p="md">
                <Stack gap="xs">
                  <Text fw={600}>{report.name}</Text>
                  <Text>
                    {report.description ||
                      t("ui.workspaceReports.noDescription")}
                  </Text>
                  {selectedWorkspaceId ? (
                    <Button
                      component={Link}
                      size="compact-sm"
                      to={APP_PATHS.newSystemFlowWithReport(
                        selectedWorkspaceId,
                        decodedSystemId,
                        report.id,
                      )}
                    >
                      {t("ui.system.reportsUseInFlow")}
                    </Button>
                  ) : null}
                </Stack>
              </Paper>
            </li>
          ))}
        </ul>
      ) : !reportsQuery.isPending && !reportsQuery.isError ? (
        <Paper className="empty" withBorder p="xl">
          <Stack align="flex-start" gap="sm">
            <Text>{t("ui.system.reportsEmpty")}</Text>
            {newFlowPath ? (
              <Button component={Link} to={newFlowPath}>
                {t("ui.system.reportsCreateFlow")}
              </Button>
            ) : null}
          </Stack>
        </Paper>
      ) : null}
    </section>
  );
}
