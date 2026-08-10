import { useCallback } from "react";
import { useParams } from "react-router-dom";
import { SchedulePanel } from "../../../../components/SchedulePanel";
import { useFlowsQuery } from "../../../queries/flowsAndRuns";
import { useSystemSchedulesQuery } from "../../../queries/workspaceData";
import { useTranslation } from "../../../../i18n";

export function SchedulesPage() {
  const { systemId } = useParams();
  const activeSystemId = systemId ? decodeURIComponent(systemId) : "";
  const flowsQuery = useFlowsQuery();
  const schedulesQuery = useSystemSchedulesQuery(activeSystemId);
  const flows = flowsQuery.data ?? [];
  const schedules = schedulesQuery.data ?? [];
  const { t } = useTranslation();
  const systemFlows = activeSystemId
    ? flows.filter((flow) => flow.system_id === activeSystemId)
    : [];
  const systemFlowIds = new Set(systemFlows.map((flow) => flow.id));
  const systemSchedules = schedules.filter((schedule) =>
    systemFlowIds.has(schedule.flow_id),
  );
  const refetchSystemSchedules = useCallback(async () => {
    await schedulesQuery.refetch();
  }, [schedulesQuery]);

  return (
    <section className="schedules-page">
      <div className="page-header">
        <p className="eyebrow">{t("ui.schedules.automation")}</p>
        <h2>{t("ui.schedules.systemTitle")}</h2>
        <p className="muted">
          {t("ui.schedules.systemDescription", {
            system: activeSystemId || t("ui.home.selectedSystem"),
          })}
        </p>
      </div>
      {activeSystemId ? (
        <SchedulePanel
          flows={systemFlows}
          schedules={systemSchedules}
          systemId={activeSystemId}
          onChanged={refetchSystemSchedules}
        />
      ) : (
        <p className="muted">{t("ui.schedules.selectSystem")}</p>
      )}
    </section>
  );
}
