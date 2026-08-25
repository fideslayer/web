import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { FlowForm } from "../../../../../../../components/FlowForm/FlowForm";
import { APP_PATHS } from "../../../../../../../app/paths";
import { useSystemsQuery } from "../../../../../../../app/queries/systems";
import { selectedReportIdFromSearch } from "./flowCreationSearch";

export function NewSystemFlowPage() {
  const navigate = useNavigate();
  const { systemId = "" } = useParams();
  const [searchParameters] = useSearchParams();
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
            APP_PATHS.systemFlows(flow.system_id ?? decodedSystemId),
          );
        }}
      />
    </section>
  );
}
