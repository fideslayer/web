import { useTranslation } from "../../../../i18n";
import { Navigate, useSearchParams } from "react-router-dom";
import { FlowGoalStep } from "../../../../components/FlowForm/FlowGoalStep/FlowGoalStep";
import { APP_PATHS } from "../../../paths";

export function NewFlowGoalPage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const systemId = searchParams.get("systemId");

  if (!systemId) return <Navigate replace to={APP_PATHS.newFlowSystem} />;

  return (
    <section className="new-flow-page">
      <div className="page-header">
        <p className="eyebrow">{t("ui.flow.new")}</p>
        <h2>{t("ui.coverage.goal")}</h2>
      </div>
      <FlowGoalStep systemId={systemId} />
    </section>
  );
}
