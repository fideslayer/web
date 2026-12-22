import { useCatalogSearchParameters } from "../../../catalog-search/use-catalog-search-parameters";
import Link from "next/link";
import { useParams, usePathname, useSearchParams } from "next/navigation";
import {
  Alert,
  Button,
  Group,
  Loader,
  Paper,
  Stack,
  Text,
} from "@mantine/core";
import { useWorkspaceContext } from "../../../../auth/workspace-context";
import { newSystemFlowPath } from "../../../navigation-paths/flow-navigation";
import { workspaceIdForRoute } from "../../../workspace-routing/route-workspace";
import {
  useFlowsQuery,
  useSystemReportsQuery,
} from "../../../queries/flowsAndRuns";
import { useTranslation } from "../../../../i18n";
import { FlowCatalogSearchControls } from "./FlowCatalogSearchControls";
import { FlowCatalogRunActions } from "./FlowCatalogRunActions";
import { FlowCatalogReportRules } from "./FlowCatalogReportRules";
import {
  filterSystemFlows,
  flowCatalogSearchFromSearchParameters,
  serializeFlowCatalogSearch,
} from "./flowCatalogSearch";

export function SystemFlowsPage() {
  const { t } = useTranslation();
  const {
    systemId: encodedSystemId = "",
    workspaceId: routeWorkspaceId,
    workspaceName,
  } = useParams<Record<string, string>>() ?? {};
  const pathname = usePathname() ?? "/";
  const routeSearch = useSearchParams()?.toString() ?? "";
  const search = routeSearch ? `?${routeSearch}` : "";
  const systemId = decodeURIComponent(encodedSystemId);
  const { searchParameters, replaceSearchParameters } =
    useCatalogSearchParameters();
  const { selectedWorkspaceId, workspaces } = useWorkspaceContext();
  const workspaceId =
    routeWorkspaceId ??
    workspaceIdForRoute({
      selectedWorkspaceId,
      workspaceName,
      workspaces,
    });
  const flowsQuery = useFlowsQuery();
  const reportsQuery = useSystemReportsQuery(systemId);
  const flows = (flowsQuery.data ?? []).filter(
    (flow) => flow.system_id === systemId,
  );
  const query = flowCatalogSearchFromSearchParameters(searchParameters);
  const filteredFlows = filterSystemFlows(flows, query);
  const newFlowPath = newSystemFlowPath(workspaceName, workspaceId, systemId);

  return (
    <section className="system-home" aria-labelledby="system-flows-title">
      <div className="page-header">
        <p className="eyebrow">{t("ui.systemsOverview.system")}</p>
        <h2 id="system-flows-title">{t("ui.systemsOverview.flows")}</h2>
        <p className="muted">{t("ui.system.flowsDescription")}</p>
        {newFlowPath ? (
          <Link
            className="onboarding-choice-action onboarding-choice-action-primary"
            href={newFlowPath}
          >
            {t("ui.flow.new")}
          </Link>
        ) : null}
      </div>
      {flowsQuery.isPending ? (
        <Group aria-live="polite" gap="xs">
          <Loader size="sm" />
          <Text c="dimmed">{t("ui.system.flowsLoading")}</Text>
        </Group>
      ) : null}
      {flowsQuery.isError ? (
        <Alert color="red" role="alert" title={t("ui.system.flowsLoadFailed")}>
          <Stack align="flex-start" gap="xs">
            <Text>{t("ui.system.flowsLoadFailedDescription")}</Text>
            <Button onClick={() => void flowsQuery.refetch()} variant="light">
              {t("ui.system.flowsRetry")}
            </Button>
          </Stack>
        </Alert>
      ) : null}

      {!flowsQuery.isPending && !flowsQuery.isError ? (
        <FlowCatalogSearchControls
          filteredCount={filteredFlows.length}
          hasFlows={flows.length > 0}
          onQueryChange={(nextQuery) =>
            replaceSearchParameters(serializeFlowCatalogSearch(nextQuery))
          }
          query={query}
          totalCount={flows.length}
        />
      ) : null}
      {!flowsQuery.isPending && !flowsQuery.isError && filteredFlows.length > 0
        ? filteredFlows.map((flow) => (
            <article className="settings-card settings-link-card" key={flow.id}>
              <div>
                <h3>{flow.name}</h3>
                <p className="muted">{flow.instructions}</p>
                <FlowCatalogReportRules
                  isLoading={reportsQuery.isPending}
                  isUnavailable={reportsQuery.isError}
                  onRetry={() => void reportsQuery.refetch()}
                  reportIds={flow.report_ids}
                  reports={reportsQuery.data ?? []}
                  returnTo={`${pathname}${search}`}
                  workspaceName={workspaceName}
                />
              </div>
              <FlowCatalogRunActions
                flowId={flow.id}
                returnTo={`${pathname}${search}`}
                systemId={systemId}
                workspaceId={workspaceId ?? undefined}
                workspaceName={workspaceName}
              />
            </article>
          ))
        : null}
      {!flowsQuery.isPending && !flowsQuery.isError && flows.length === 0 ? (
        <Paper className="empty" p="xl" withBorder>
          <Stack align="flex-start" gap="sm">
            <Text fw={600}>{t("ui.system.flowsEmptyTitle")}</Text>
            <Text>{t("ui.system.flowsEmpty")}</Text>
            {newFlowPath ? (
              <Button component={Link} href={newFlowPath}>
                {t("ui.flow.new")}
              </Button>
            ) : (
              <Text c="dimmed">{t("ui.system.flowsWorkspaceRequired")}</Text>
            )}
          </Stack>
        </Paper>
      ) : null}
    </section>
  );
}
