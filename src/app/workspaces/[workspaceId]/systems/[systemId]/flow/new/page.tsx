import { useNavigate, useParams } from "react-router-dom";
import { FlowForm } from "../../../../../../../components/FlowForm/FlowForm";
import { APP_PATHS } from "../../../../../../../app/paths";
import { useSystemsQuery } from "../../../../../../../app/queries/systems";

export function NewSystemFlowPage() {
  const navigate = useNavigate();
  const { systemId = "" } = useParams();
  const decodedSystemId = decodeURIComponent(systemId);
  const systemsQuery = useSystemsQuery();

  return (
    <section className="new-flow-page">
      <FlowForm
        selectedSystemId={decodedSystemId}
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
