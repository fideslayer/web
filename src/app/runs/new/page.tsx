import { Button } from "@mantine/core";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { RunSetupPage } from "../../../components/RunSetupPage";
import { useFlowsQuery, useReportsQuery } from "../../queries/flowsAndRuns";
import { useTranslation } from "../../../i18n";
import { systemFlowReturnPath } from "../../flow-navigation";

import { runCreationHandoffPath } from "./run-creation-handoff";
import { runSetupSelectionFromSearchParameters } from "./runSetupSelection";
import {
  runSetupResourceState,
  unavailableRunSetupResources,
} from "./run-setup-resource-state";
import { RunSetupResourceState } from "./RunSetupResourceState";

export function NewRunPage() {
  const flowsQuery = useFlowsQuery();
  const reportsQuery = useReportsQuery();
  const flows = flowsQuery.data ?? [];
  const reports = reportsQuery.data ?? [];
  const resourceState = runSetupResourceState({
    flows: flowsQuery,
    reports: reportsQuery,
  });
  const unavailableResources = unavailableRunSetupResources({
    flows: flowsQuery,
    reports: reportsQuery,
  });
  const { t } = useTranslation();
  const router = useRouter();
  const { systemId: routeSystemId, workspaceName } =
    useParams<Record<string, string>>() ?? {};
  const searchParameters = new URLSearchParams(useSearchParams()?.toString());
  const flowCatalogReturnPath = systemFlowReturnPath(
    searchParameters.get("returnTo"),
    "",
  );
  const selection = runSetupSelectionFromSearchParameters(
    searchParameters,
    flows,
    reports,
    routeSystemId ? decodeURIComponent(routeSystemId) : undefined,
  );

  return (
    <section className="new-run-page">
      <div className="page-header">
        <p className="eyebrow">{t("ui.newRun.eyebrow")}</p>
        <h2>{t("ui.newRun.title")}</h2>
        <p className="muted">{t("ui.newRun.description")}</p>
        {flowCatalogReturnPath ? (
          <Button
            component={Link}
            href={flowCatalogReturnPath}
            variant="subtle"
            w="fit-content"
          >
            {t("ui.flow.backToFlows")}
          </Button>
        ) : null}
      </div>
      {resourceState !== "ready" ? (
        <RunSetupResourceState
          isRetrying={flowsQuery.isFetching || reportsQuery.isFetching}
          onRetry={() => {
            void Promise.all(
              unavailableResources.map((resource) =>
                resource === "flows"
                  ? flowsQuery.refetch()
                  : reportsQuery.refetch(),
              ),
            );
          }}
          state={resourceState}
          unavailableResources={unavailableResources}
        />
      ) : (
        <RunSetupPage
          key={`${selection.systemId ?? ""}:${selection.flowIds.join(",")}:${selection.reportIds.join(",")}`}
          existingFlows={selection.availableFlows}
          existingReports={reports}
          initialFlowIds={selection.flowIds}
          initialReportIds={selection.reportIds}
          onStarted={(runs) => {
            void router.push(
              runCreationHandoffPath(runs, {
                systemId: selection.systemId,
                workspaceName,
              }),
            );
          }}
        />
      )}
    </section>
  );
}
