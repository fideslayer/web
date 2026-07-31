import { SchedulePanel } from "../../components/SchedulePanel";
import { useAppState } from "../state";

export function SchedulesPage() {
  const { flows, refresh, schedules } = useAppState();
  return (
    <section className="schedules-page">
      <div className="page-header">
        <p className="eyebrow">Automation</p>
        <h2>Schedules management</h2>
        <p className="muted">Manage weekday run schedules separately from the run list.</p>
      </div>
      <SchedulePanel flows={flows} schedules={schedules} onChanged={refresh} />
    </section>
  );
}
