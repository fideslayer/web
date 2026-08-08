import { RunSetupPage } from "../../../components/RunSetupPage";
import { APP_PATHS } from "../../paths";
import { useAppState } from "../../state";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "../../../i18n";
export function NewFlowPage() {
  const { refresh } = useAppState(); const { t } = useTranslation(); const navigate = useNavigate();
  return <section className="new-flow-page"><div className="page-header"><p className="eyebrow">{t("ui.newRun.eyebrow")}</p><h2>{t("ui.flow.new")}</h2><p className="muted">Create a reusable Flow. Add a Change later when you start a Validation.</p></div><RunSetupPage onCreated={async (flow) => { await refresh(); void navigate(APP_PATHS.systemFlows(flow.system_id)); }} /></section>;
}
