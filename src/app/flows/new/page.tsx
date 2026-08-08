import { useNavigate } from "react-router-dom";
import { FlowForm } from "../../../components/FlowForm/FlowForm";
import { APP_PATHS } from "../../paths";
import { useAppState } from "../../state";
import { useTranslation } from "../../../i18n";

export function NewFlowPage() {
  const { refresh } = useAppState();
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <section className="new-flow-page">
      <div className="page-header">
        <p className="eyebrow">{t("ui.flow.new")}</p>
        <h2>{t("ui.flow.new")}</h2>
        <p className="muted">{t("ui.newRun.description")}</p>
      </div>
      <FlowForm onCreated={async (flow) => {
        await refresh();
        void navigate(flow.system_id ? APP_PATHS.systemFlows(flow.system_id) : APP_PATHS.home);
      }} />
    </section>
  );
}
