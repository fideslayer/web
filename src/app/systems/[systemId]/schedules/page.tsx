import { useParams } from "react-router-dom";
import { SchedulePanel } from "../../../../components/SchedulePanel";
import { useAppState } from "../../../state";

export function SchedulesPage() {
  const { systemId } = useParams();
  const { flows, refresh, schedules, selectedSystemId } = useAppState();
  const activeSystemId = systemId ?? selectedSystemId;
  const systemFlows = activeSystemId ? flows.filter((flow) => flow.system_id === activeSystemId) : [];
  const systemFlowIds = new Set(systemFlows.map((flow) => flow.id));
  const systemSchedules = schedules.filter((schedule) => systemFlowIds.has(schedule.flow_id));

  return (
    <section className="schedules-page">
      <div className="page-header">
        <p className="eyebrow">System automation</p>
        <h2>System Scheduling</h2>
        <p className="muted">
          Manage weekday run schedules for {activeSystemId ?? "the selected System"}. Scheduling is scoped to the active System's Flows.
        </p>
      </div>
      {activeSystemId ? (
        <SchedulePanel flows={systemFlows} schedules={systemSchedules} systemId={activeSystemId} onChanged={refresh} />
      ) : (
        <p className="muted">Select a System before managing schedules.</p>
      )}
    </section>
  );
}
