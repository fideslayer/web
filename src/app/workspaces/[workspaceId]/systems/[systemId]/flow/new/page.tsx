import { Button } from "@mantine/core";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { useWorkspaceContext } from "../../../../../../../auth/workspace-context";
import { FlowForm } from "../../../../../../../components/FlowForm/FlowForm";
import { useSystemsQuery } from "../../../../../../queries/systems";
import { useTranslation } from "../../../../../../../i18n";
import { selectedReportIdFromSearch } from "./flowCreationSearch";
import { flowCreationReturnPath } from "./flowCreationNavigation";

export function NewSystemFlowPage() {
  const navigate = useNavigate();
  const { systemId = "", workspaceId } = useParams();
  const [searchParameters] = useSearchParams();
  const { workspaces } = useWorkspaceContext();
  const { t } = useTranslation();
  const decodedSystemId = decodeURIComponent(systemId);
  const systemsQuery = useSystemsQuery();
  const selectedReportId = selectedReportIdFromSearch(searchParameters);
  const returnPath = flowCreationReturnPath(
    workspaces,
    workspaceId,
    decodedSystemId,
  );

  return (
    <section className="new-flow-page">
      <Button component={Link} to={returnPath} variant="subtle">
        {t("ui.flow.cancelCreation")}
      </Button>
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
