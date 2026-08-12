import { useParams } from "react-router-dom";
import { FlowGoalStep } from "../../../../../../../components/FlowForm/FlowGoalStep/FlowGoalStep";
import { useTranslation } from "../../../../../../../i18n";

export function NewSystemFlowPage() {
  const { t } = useTranslation();
  const { systemId = "" } = useParams();
  const decodedSystemId = decodeURIComponent(systemId);

  return (
    <section className="new-flow-page">
      <div className="page-header">
        <p className="eyebrow">{t("ui.flow.new")}</p>
        <h2>{t("ui.coverage.goal")}</h2>
      </div>
      <FlowGoalStep systemId={decodedSystemId} />
    </section>
  );
}
