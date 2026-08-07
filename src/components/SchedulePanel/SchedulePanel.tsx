import { useState } from "react";
import { Select } from "@mantine/core";
import { api } from "../../api";
import type { Flow, Schedule } from "../../api";
import { useTranslation } from "../../i18n";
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
  const { t } = useTranslation();
  const environmentKeys = [...new Set(flows.flatMap((flow) => Object.keys(flow.environments ?? {})))];
  const [flowId, setFlowId] = useState("");
  const [environmentKey, setEnvironmentKey] = useState(environmentKeys[0] ?? "dev");
  const [localTime, setLocalTime] = useState("09:00");
  const [timezone, setTimezone] = useState(defaultTimezone());
  const [error, setError] = useState<string | null>(null);
  const flowName = (id: string) => flows.find((flow) => flow.id === id)?.name ?? id.slice(0, 8);

  return (
    <section className="schedules">
      <h2><HelpLabel help={t("ui.schedules.title")}>{t("ui.schedules.title")}</HelpLabel></h2>
      {schedules.length === 0 && <p className="muted">{t("ui.schedules.empty")}</p>}
      {schedules.map((schedule) => (
        <article key={schedule.id} className="schedule-card">
          <strong><HelpLabel help={t("ui.schedules.scheduledFlow")}>{t("ui.schedules.scheduledFlow")}</HelpLabel>: {flowName(schedule.flow_id)}</strong>
          <span>{schedule.system_id} · {schedule.environment_key} · {t("ui.schedules.weekdaysAt")} {schedule.local_time}</span>
          <span><HelpLabel help={t("ui.schedules.nextRun")}>{t("ui.schedules.nextRun")}</HelpLabel> {formatDate(schedule.next_run_at)}</span>
          {schedule.last_occurrence && <span>{t("ui.schedules.last", { status: scheduleStatus(schedule) })}</span>}
          <div className="settings-actions">
            <HelpLabel help={t("ui.schedules.pauseResume")}>{t("ui.schedules.pauseResume")}</HelpLabel>
            <button onClick={() => toggle(schedule, onChanged, setError)}>
              {schedule.enabled ? t("ui.schedules.pause") : t("ui.schedules.resume")}
            </button>
          </div>
        </article>
      ))}
      {flows.length > 0 && (
        <form className="schedule-form" onSubmit={(event) => submit(event, { flowId, environmentKey, localTime, timezone, systemId, onChanged, setError })}>
          <label>
            <HelpLabel help={t("ui.schedules.systemFlow")}>{t("ui.schedules.systemFlow")}</HelpLabel>
            <Select
              aria-label={t("ui.schedules.systemFlow")}
              data={flows.map((flow) => ({ value: flow.id, label: flow.name }))}
              placeholder={t("ui.schedules.pickFlow")}
              required
              value={flowId}
              onChange={(value) => setFlowId(value ?? "")}
            />
          </label>
          <label>
            <HelpLabel help={t("ui.schedules.environmentKey")}>{t("ui.schedules.environmentKey")}</HelpLabel>
            <Select
              aria-label={t("ui.schedules.environmentKey")}
              data={environmentKeys}
              value={environmentKey}
              onChange={(value) => setEnvironmentKey(value ?? "")}
              searchable
              allowDeselect={false}
            />
          </label>
          <label>
            <HelpLabel help={t("ui.schedules.localTime")}>{t("ui.schedules.localTime")}</HelpLabel>
            <input type="time" value={localTime} onChange={(event) => setLocalTime(event.target.value)} />
          </label>
          <label>
            <HelpLabel help={t("ui.schedules.timezone")}>{t("ui.schedules.timezone")}</HelpLabel>
            <input value={timezone} onChange={(event) => setTimezone(event.target.value)} />
          </label>
          {error && <div className="error">{error}</div>}
          <HelpLabel help={t("ui.schedules.action")}>{t("ui.schedules.action")}</HelpLabel>
          <button type="submit">{t("ui.schedules.submit")}</button>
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
