import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useWorkspaceContext } from "../../../../../../../auth/workspace-context";
import { FlowForm } from "../../../../../../../components/FlowForm/FlowForm";
import { useSystemsQuery } from "../../../../../../../app/queries/systems";
import { selectedReportIdFromSearch } from "./flowCreationSearch";
import { flowCreationReturnPath } from "./flowCreationNavigation";

export function NewSystemFlowPage() {
  const navigate = useNavigate();
  const { systemId = "", workspaceId } = useParams();
  const [searchParameters] = useSearchParams();
  const { workspaces } = useWorkspaceContext();
  const decodedSystemId = decodeURIComponent(systemId);
  const systemsQuery = useSystemsQuery();
  const selectedReportId = selectedReportIdFromSearch(searchParameters);

  return (
    <section className="new-flow-page">
      <FlowForm
        selectedSystemId={decodedSystemId}
        selectedReportId={selectedReportId}
        systemRecords={systemsQuery.systems}
        onCreated={async (flow) => {
          await navigate(
            flowCreationReturnPath(
              workspaces,
              workspaceId,
              flow.system_id ?? decodedSystemId,
            ),
          );
        }}
      />
    </section>
  );
}
