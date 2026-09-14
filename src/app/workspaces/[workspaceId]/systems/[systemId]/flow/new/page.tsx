import { Button } from "@mantine/core";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useWorkspaceContext } from "../../../../../../../auth/workspace-context";
import { FlowForm } from "../../../../../../../components/FlowForm/FlowForm";
import { useSystemsQuery } from "../../../../../../queries/systems";
import { useTranslation } from "../../../../../../../i18n";
import { selectedReportIdFromSearch } from "./flowCreationSearch";
import { flowCreationReturnPath } from "./flowCreationNavigation";
import { FlowCreationSystemResourceState } from "./FlowCreationSystemResourceState";
import { flowCreationSystemResourceState } from "./flow-creation-system-resource-state";

export function NewSystemFlowPage() {
  const router = useRouter();
  const {
    systemId = "",
    workspaceId,
    workspaceName,
  } = useParams<Record<string, string>>() ?? {};
  const searchParameters = new URLSearchParams(useSearchParams()?.toString());
  const { workspaces } = useWorkspaceContext();
  const { t } = useTranslation();
  const decodedSystemId = decodeURIComponent(systemId);
  const systemsQuery = useSystemsQuery();
  const selectedSystem = systemsQuery.systems.find(
    (system) => system.id === decodedSystemId,
  );
  const resourceState = flowCreationSystemResourceState({
    hasSystem: Boolean(selectedSystem),
    isError: systemsQuery.isError,
    isPending: systemsQuery.isPending,
  });
  const selectedReportId = selectedReportIdFromSearch(searchParameters);
  const returnPath = flowCreationReturnPath(
    workspaces,
    workspaceId,
    workspaceName,
    decodedSystemId,
  );

  return (
    <section className="new-flow-page">
      <Button component={Link} href={returnPath} variant="subtle">
        {t("ui.flow.cancelCreation")}
      </Button>
      {resourceState !== "ready" ? (
        <FlowCreationSystemResourceState
          isRetrying={systemsQuery.isFetching}
          onRetry={() => void systemsQuery.refetch()}
          state={resourceState}
        />
      ) : (
        <FlowForm
          selectedSystemId={decodedSystemId}
          selectedReportId={selectedReportId}
          systemRecords={systemsQuery.systems}
          onCreated={async (flow) => {
            await router.push(
              flowCreationReturnPath(
                workspaces,
                workspaceId,
                workspaceName,
                flow.system_id ?? decodedSystemId,
              ),
            );
          }}
        />
      )}
    </section>
  );
}
