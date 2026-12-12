import {
  Alert,
  Button,
  Group,
  Loader,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { useParams, usePathname, useSearchParams } from "next/navigation";
import { useWorkspaceContext } from "../../../../auth/workspace-context";
import { useTranslation } from "../../../../i18n";
import { newSystemFlowPath } from "../../../flow-navigation";
import { workspaceIdForRoute } from "../../../route-workspace";
import {
  useFlowsQuery,
  useSystemReportsQuery,
} from "../../../queries/flowsAndRuns";
import { ReportCatalogSearchControls } from "./ReportCatalogSearchControls";
import { SystemReportCatalogItem } from "./SystemReportCatalogItem";
import { SystemReportCreationAction } from "./SystemReportCreationAction";
import { SystemReportEmptyState } from "./SystemReportEmptyState";
import { SystemReportFlowCreationAction } from "./SystemReportFlowCreationAction";
import { useSystemReportCatalogFilters } from "./useSystemReportCatalogFilters";

export function SystemReportsPage() {
  const { t } = useTranslation();
  const {
    systemId = "",
    workspaceId: routeWorkspaceId,
    workspaceName,
  } = useParams<Record<string, string>>() ?? {};
  const pathname = usePathname() ?? "/";
  const routeSearch = useSearchParams()?.toString() ?? "";
  const search = routeSearch ? `?${routeSearch}` : "";
  const decodedSystemId = decodeURIComponent(systemId);
  const { selectedWorkspaceId, workspaces } = useWorkspaceContext();
  const workspaceId =
    routeWorkspaceId ??
    workspaceIdForRoute({
      selectedWorkspaceId,
      workspaceName,
      workspaces,
    });
  const reportsQuery = useSystemReportsQuery(decodedSystemId);
  const flowsQuery = useFlowsQuery();
  const reports = reportsQuery.data ?? [];
  const flows = (flowsQuery.data ?? []).filter(
    (flow) => flow.system_id === decodedSystemId,
  );
  const usageFilterAvailable = flowsQuery.isSuccess;
  const {
    clearFilters,
    filteredReports,
    query,
    setQuery,
    setUnusedOnly,
    unusedOnly,
  } = useSystemReportCatalogFilters({ flows, reports, usageFilterAvailable });
  const newFlowPath = newSystemFlowPath(
    workspaceName,
    workspaceId,
    decodedSystemId,
  );

  return (
    <section className="reports-page" aria-labelledby="system-reports-title">
      <Stack className="page-header" gap="xs">
        <p className="eyebrow">{t("ui.system.pageEyebrow")}</p>
        <Title id="system-reports-title" order={2}>
          {t("ui.system.reportsTitle")}
        </Title>
        <Text>{t("ui.system.reportsDescription")}</Text>
        <SystemReportCreationAction
          returnPath={`${pathname}${search}`}
          systemId={decodedSystemId}
          workspaceId={routeWorkspaceId ?? null}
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
          filteredCount={filteredReports.length}
          onClearFilters={clearFilters}
          onUnusedOnlyChange={setUnusedOnly}
          totalCount={reports.length}
          onQueryChange={setQuery}
          query={query}
          unusedOnly={unusedOnly}
          usageFilterAvailable={usageFilterAvailable}
        />
      ) : null}
      {!reportsQuery.isPending &&
      !reportsQuery.isError &&
      filteredReports.length ? (
        <ul className="report-registry-list">
          {filteredReports.map((report) => (
            <SystemReportCatalogItem
              flows={flows}
              isFlowUsageLoading={flowsQuery.isPending}
              isFlowUsageUnavailable={flowsQuery.isError}
              key={report.id}
              newFlowPath={(reportId) =>
                newFlowPath
                  ? `${newFlowPath}?report=${encodeURIComponent(reportId)}`
                  : null
              }
              onRetryFlowUsage={() => void flowsQuery.refetch()}
              report={report}
              returnTo={`${pathname}${search}`}
              systemId={decodedSystemId}
              workspaceId={routeWorkspaceId ?? null}
              workspaceName={workspaceName}
            />
          ))}
        </ul>
      ) : !reportsQuery.isPending &&
        !reportsQuery.isError &&
        reports.length === 0 ? (
        <SystemReportEmptyState
          newFlowPath={newFlowPath}
          returnPath={`${pathname}${search}`}
          systemId={decodedSystemId}
          workspaceId={routeWorkspaceId ?? null}
          workspaceName={workspaceName}
        />
      ) : null}
    </section>
  );
}
