import { useNavigate } from "react-router-dom";
import { FlowForm } from "../../../components/FlowForm/FlowForm";
import { APP_PATHS } from "../../paths";
import { useSystemsQuery } from "../../queries/systems";
import { useAppState } from "../../state";
import { useTranslation } from "../../../i18n";

export function NewFlowPage() {
  const { selectedSystemId } = useAppState();
  const systemsQuery = useSystemsQuery();
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <section className="new-flow-page">
      <div className="page-header">
        <p className="eyebrow">{t("ui.flow.new")}</p>
        <h2>{t("ui.flow.new")}</h2>
      </div>
      <FlowForm
        selectedSystemId={selectedSystemId}
        systemRecords={systemsQuery.systems}
        onCreated={(flow) => {
          void navigate(
            flow.system_id
              ? APP_PATHS.systemFlows(flow.system_id)
              : APP_PATHS.home,
          );
        }}
      />
    </section>
  );
}
