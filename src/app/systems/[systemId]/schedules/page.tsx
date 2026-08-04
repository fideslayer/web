import { useParams } from "react-router-dom";
import { SchedulePanel } from "../../../../components/SchedulePanel";
import { useAppState } from "../../../state";
import { useTranslation } from "../../../../i18n";

export function SchedulesPage() {
  const { systemId } = useParams();
  const { flows, refresh, schedules, selectedSystemId } = useAppState();
  const { t } = useTranslation();
  const activeSystemId = systemId ?? selectedSystemId;
  const systemFlows = activeSystemId ? flows.filter((flow) => flow.system_id === activeSystemId) : [];
  const systemFlowIds = new Set(systemFlows.map((flow) => flow.id));
  const systemSchedules = schedules.filter((schedule) => systemFlowIds.has(schedule.flow_id));

  return (
    <section className="schedules-page">
      <div className="page-header">
        <p className="eyebrow">{t("ui.schedules.automation")}</p>
        <h2>{t("ui.schedules.systemTitle")}</h2>
        <p className="muted">{t("ui.schedules.systemDescription", { system: activeSystemId ?? t("ui.home.selectedSystem") })}</p>
      </div>
      {activeSystemId ? (
        <SchedulePanel flows={systemFlows} schedules={systemSchedules} systemId={activeSystemId} onChanged={refresh} />
      ) : (
        <p className="muted">{t("ui.schedules.selectSystem")}</p>
      )}
    </section>
  );
}
