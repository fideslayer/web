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
import {
  Link,
  useLocation,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { useWorkspaceContext } from "../../../../auth/workspace-context";
import { useTranslation } from "../../../../i18n";
import { APP_PATHS } from "../../../paths";
import { workspaceIdForRoute } from "../../../route-workspace";
import { useSystemReportsQuery } from "../../../queries/flowsAndRuns";
import { ReportCatalogSearchControls } from "./ReportCatalogSearchControls";
import {
  filterSystemReports,
  reportCatalogSearchFromSearchParameters,
  serializeReportCatalogSearch,
} from "./reportCatalogSearch";
import { SystemReportEditLink } from "./SystemReportEditLink";
import { SystemReportCreationAction } from "./SystemReportCreationAction";
import { SystemReportEmptyState } from "./SystemReportEmptyState";
import { SystemReportFlowCreationAction } from "./SystemReportFlowCreationAction";

export function SystemReportsPage() {
  const { t } = useTranslation();
  const { systemId = "", workspaceName } = useParams();
  const location = useLocation();
  const decodedSystemId = decodeURIComponent(systemId);
  const [searchParameters, setSearchParameters] = useSearchParams();
  const { selectedWorkspaceId, workspaces } = useWorkspaceContext();
  const workspaceId = workspaceIdForRoute({
    selectedWorkspaceId,
    workspaceName,
    workspaces,
  });
  const reportsQuery = useSystemReportsQuery(decodedSystemId);
  const reports = reportsQuery.data ?? [];
  const query = reportCatalogSearchFromSearchParameters(searchParameters);
  const filteredReports = filterSystemReports(reports, query);
  const newFlowPath = workspaceId
    ? APP_PATHS.newSystemFlow(workspaceId, decodedSystemId)
    : null;

  return (
    <section className="reports-page" aria-labelledby="system-reports-title">
      <Stack className="page-header" gap="xs">
        <p className="eyebrow">{t("ui.system.pageEyebrow")}</p>
        <Title id="system-reports-title" order={2}>
          {t("ui.system.reportsTitle")}
        </Title>
        <Text>{t("ui.system.reportsDescription")}</Text>
        <SystemReportCreationAction
          returnPath={`${location.pathname}${location.search}`}
          workspaceName={workspaceName}
        />
        <SystemReportFlowCreationAction newFlowPath={newFlowPath} />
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
      {!reportsQuery.isPending && !reportsQuery.isError ? (
        <ReportCatalogSearchControls
          hasMatches={filteredReports.length > 0}
          hasReports={reports.length > 0}
          onQueryChange={(nextQuery) =>
            setSearchParameters(serializeReportCatalogSearch(nextQuery), {
              replace: true,
            })
          }
          query={query}
        />
      ) : null}
      {!reportsQuery.isPending &&
      !reportsQuery.isError &&
      filteredReports.length ? (
        <ul className="report-registry-list">
          {filteredReports.map((report) => (
            <li key={report.id}>
              <Paper withBorder p="md">
                <Stack gap="xs">
                  <Text fw={600}>{report.name}</Text>
                  <Text>
                    {report.description ||
                      t("ui.workspaceReports.noDescription")}
                  </Text>
                  <Group gap="xs">
                    <SystemReportEditLink
                      label={t("ui.workspaceReports.edit")}
                      reportId={report.id}
                      returnTo={`${location.pathname}${location.search}`}
                      workspaceName={workspaceName}
                    />
                    {workspaceId ? (
                      <Button
                        component={Link}
                        size="compact-sm"
                        to={APP_PATHS.newSystemFlowWithReport(
                          workspaceId,
                          decodedSystemId,
                          report.id,
                        )}
                      >
                        {t("ui.system.reportsUseInFlow")}
                      </Button>
                    ) : null}
                  </Group>
                </Stack>
              </Paper>
            </li>
          ))}
        </ul>
      ) : !reportsQuery.isPending &&
        !reportsQuery.isError &&
        reports.length === 0 ? (
        <SystemReportEmptyState
          newFlowPath={newFlowPath}
          returnPath={`${location.pathname}${location.search}`}
          workspaceName={workspaceName}
        />
      ) : null}
    </section>
  );
}
