import { useTranslation } from "../../../../i18n";
import { FlowSystemStep } from "../../../../components/FlowForm/FlowSystemStep/FlowSystemStep";
import { useSystemsQuery } from "../../../queries/systems";
import { useAppState } from "../../../state";

export function NewFlowSystemPage() {
  const { selectedSystemId } = useAppState();
  const systemsQuery = useSystemsQuery();
  const { t } = useTranslation();

  return (
    <section className="new-flow-page">
      <div className="page-header">
        <p className="eyebrow">{t("ui.flow.new")}</p>
        <h2>{t("ui.flow.new")}</h2>
      </div>
      <FlowSystemStep
        selectedSystemId={selectedSystemId}
        systemRecords={systemsQuery.systems}
      />
    </section>
  );
}
