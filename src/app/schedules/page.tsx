import { useAppState } from "../state";

export function SchedulesPage() {
  const { flows, schedules } = useAppState();
  const systems = [...new Set(flows.map((flow) => flow.system_id).filter((value): value is string => Boolean(value?.trim())))];
  return (
    <section className="schedules-page">
      <div className="page-header">
        <p className="eyebrow">Automation</p>
        <h2>Schedules moved to each System</h2>
        <p className="muted">Scheduling is configured from the relevant System page so recurring checks stay scoped to that System's Flows and Environments.</p>
      </div>
      <div className="settings-card settings-link-card">
        <div>
          <h3>Choose a System</h3>
          <p className="muted">{schedules.length} schedules are stored with System scope and no longer managed globally.</p>
        </div>
        <div className="settings-actions">
          {systems.map((systemId) => <a className="use-in-run-link" href={`/systems/${encodeURIComponent(systemId)}`} key={systemId}>{systemId}</a>)}
          {systems.length === 0 ? <a className="use-in-run-link" href="/environments">Manage systems</a> : null}
        </div>
      </div>
    </section>
  );
}
