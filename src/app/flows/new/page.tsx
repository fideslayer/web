import { RunSetupPage } from "../../../components/RunSetupPage";
import { APP_PATHS } from "../../paths";
import { useAppState } from "../../state";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "../../../i18n";

export function NewFlowPage() {
  const { flows, reports, refresh } = useAppState();
  const { t } = useTranslation();
  const navigate = useNavigate();
  return (
    <section className="new-flow-page">
      <div className="page-header">
        <p className="eyebrow">{t("ui.newRun.eyebrow")}</p>
        <h2>{t("ui.newRun.title")}</h2>
        <p className="muted">{t("ui.newRun.description")}</p>
      </div>
      <RunSetupPage
        existingFlows={flows}
        existingReports={reports}
        onStarted={async () => {
          await refresh();
          void navigate(APP_PATHS.releaseReview);
        }}
      />
    </section>
  );
}
