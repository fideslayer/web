import { useState } from "react";
import { api } from "../../api";
import type { Flow, Schedule } from "../../api";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";

export function SchedulePanel({
  flows,
  schedules,
  systemId,
  onChanged,
}: {
  flows: Flow[];
  schedules: Schedule[];
  systemId: string;
  onChanged: () => Promise<void> | void;
}) {
  const environmentKeys = [...new Set(flows.flatMap((flow) => Object.keys(flow.environments ?? {})))];
  const [flowId, setFlowId] = useState("");
  const [environmentKey, setEnvironmentKey] = useState(environmentKeys[0] ?? "dev");
  const [localTime, setLocalTime] = useState("09:00");
  const [timezone, setTimezone] = useState(defaultTimezone());
  const [error, setError] = useState<string | null>(null);
  const flowName = (id: string) => flows.find((flow) => flow.id === id)?.name ?? id.slice(0, 8);

  return (
    <section className="schedules">
      <h2><HelpLabel help="Schedules belong to this System. They start weekday runs for one of the System's Flows and Environments, then use the same backend run path and Report flow as manual runs.">Schedules</HelpLabel></h2>
      {schedules.length === 0 && <p className="muted">No weekday schedules yet.</p>}
      {schedules.map((schedule) => (
        <article key={schedule.id} className="schedule-card">
          <strong><HelpLabel help="The scheduled Flow defines what the agent checks. Each scheduled occurrence produces a normal Run and Report for review.">Scheduled flow</HelpLabel>: {flowName(schedule.flow_id)}</strong>
          <span>{schedule.system_id} · {schedule.environment_key} · weekdays at {schedule.local_time}</span>
          <span><HelpLabel help="Next run shows when the scheduler will ask the backend to start the next weekday run for this flow/environment pair.">Next run</HelpLabel> {formatDate(schedule.next_run_at)}</span>
          {schedule.last_occurrence && <span>Last {scheduleStatus(schedule)}</span>}
          <div className="settings-actions">
            <HelpLabel help="Pause stops future scheduled occurrences without deleting the schedule. Resume allows the next weekday occurrence to start a normal Run and Report again.">Pause or resume</HelpLabel>
            <button onClick={() => toggle(schedule, onChanged, setError)}>
              {schedule.enabled ? "Pause" : "Resume"}
            </button>
          </div>
        </article>
      ))}
      {flows.length > 0 && (
        <form className="schedule-form" onSubmit={(event) => submit(event, { flowId, environmentKey, localTime, timezone, systemId, onChanged, setError })}>
          <label>
            <HelpLabel help="Pick one of this System's reusable Flows. Scheduling does not change the Flow; it only adds a recurring trigger for it.">System Flow</HelpLabel>
            <select required value={flowId} onChange={(event) => setFlowId(event.target.value)}>
              <option value="">Pick flow</option>
              {flows.map((flow) => <option key={flow.id} value={flow.id}>{flow.name}</option>)}
            </select>
          </label>
          <label>
            <HelpLabel help="Environment key chooses the target context for each scheduled run, such as dev, qa, or production. It affects URL/context, not the runtime infrastructure.">Environment key</HelpLabel>
            <input list="system-schedule-environments" value={environmentKey} onChange={(event) => setEnvironmentKey(event.target.value)} />
            <datalist id="system-schedule-environments">
              {environmentKeys.map((key) => <option key={key} value={key} />)}
            </datalist>
          </label>
          <label>
            <HelpLabel help="Local time controls when weekday occurrences are created. The generated Run and Report keep the schedule context for review.">Local time</HelpLabel>
            <input type="time" value={localTime} onChange={(event) => setLocalTime(event.target.value)} />
          </label>
          <label>
            <HelpLabel help="Timezone makes the weekday trigger stable for the team reviewing the Report, regardless of where the backend runs.">Timezone</HelpLabel>
            <input value={timezone} onChange={(event) => setTimezone(event.target.value)} />
          </label>
          {error && <div className="error">{error}</div>}
          <HelpLabel help="Schedule weekdays saves this recurring trigger. Each occurrence asks the backend to start a Run, then reviewers inspect the generated Report and Evidence.">Schedule action</HelpLabel>
          <button type="submit">Schedule weekdays</button>
        </form>
      )}
    </section>
  );
}

async function toggle(schedule: Schedule, onChanged: () => Promise<void> | void, setError: (value: string | null) => void) {
  setError(null);
  try {
    if (schedule.enabled) await api.pauseSchedule(schedule.id, "Paused from client");
    else await api.resumeSchedule(schedule.id);
    await onChanged();
  } catch (error) {
    setError(String(error));
  }
}

async function submit(
  event: React.FormEvent,
  input: {
    flowId: string;
    environmentKey: string;
    localTime: string;
    timezone: string;
    systemId: string;
    onChanged: () => Promise<void> | void;
    setError: (value: string | null) => void;
  },
) {
  event.preventDefault();
  input.setError(null);
  try {
    await api.createSystemSchedule(input.systemId, {
      flow_id: input.flowId,
      environment_key: input.environmentKey,
      local_time: input.localTime,
      timezone: input.timezone,
    });
    await input.onChanged();
  } catch (error) {
    input.setError(String(error));
  }
}

function defaultTimezone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}

function formatDate(value: string) {
  return new Date(value).toLocaleString([], { dateStyle: "short", timeStyle: "short" });
}

function scheduleStatus(schedule: Schedule) {
  const occurrence = schedule.last_occurrence;
  if (!occurrence) return "none";
  if (occurrence.status === "skipped_overlap") return `skipped overlap (${occurrence.active_run_id?.slice(0, 8)})`;
  if (typeof occurrence.status === "object") return occurrence.status.run;
  return occurrence.status.replaceAll("_", " ");
}
