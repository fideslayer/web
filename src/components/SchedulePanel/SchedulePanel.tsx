import { useState } from "react";
import { api } from "../../api";
import type { Flow, Schedule } from "../../api";

export function SchedulePanel({
  flows,
  schedules,
  onChanged,
}: {
  flows: Flow[];
  schedules: Schedule[];
  onChanged: () => Promise<void> | void;
}) {
  const [flowId, setFlowId] = useState("");
  const [environmentKey, setEnvironmentKey] = useState("dev");
  const [localTime, setLocalTime] = useState("09:00");
  const [timezone, setTimezone] = useState(defaultTimezone());
  const [error, setError] = useState<string | null>(null);
  const flowName = (id: string) => flows.find((flow) => flow.id === id)?.name ?? id.slice(0, 8);

  return (
    <section className="schedules">
      <h2>Schedules</h2>
      {schedules.length === 0 && <p className="muted">No weekday schedules yet.</p>}
      {schedules.map((schedule) => (
        <article key={schedule.id} className="schedule-card">
          <strong>{flowName(schedule.flow_id)}</strong>
          <span>{schedule.environment_key} · weekdays at {schedule.local_time}</span>
          <span>Next {formatDate(schedule.next_run_at)}</span>
          {schedule.last_occurrence && <span>Last {scheduleStatus(schedule)}</span>}
          <button onClick={() => toggle(schedule, onChanged, setError)}>
            {schedule.enabled ? "Pause" : "Resume"}
          </button>
        </article>
      ))}
      {flows.length > 0 && (
        <form className="schedule-form" onSubmit={(event) => submit(event, { flowId, environmentKey, localTime, timezone, onChanged, setError })}>
          <select required value={flowId} onChange={(event) => setFlowId(event.target.value)}>
            <option value="">Pick flow</option>
            {flows.map((flow) => <option key={flow.id} value={flow.id}>{flow.name}</option>)}
          </select>
          <input value={environmentKey} onChange={(event) => setEnvironmentKey(event.target.value)} />
          <input type="time" value={localTime} onChange={(event) => setLocalTime(event.target.value)} />
          <input value={timezone} onChange={(event) => setTimezone(event.target.value)} />
          {error && <div className="error">{error}</div>}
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
    onChanged: () => Promise<void> | void;
    setError: (value: string | null) => void;
  },
) {
  event.preventDefault();
  input.setError(null);
  try {
    await api.createSchedule({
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
