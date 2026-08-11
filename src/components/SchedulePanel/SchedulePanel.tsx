import { useState } from "react";
import { useToggleScheduleMutation } from "../../app/queries/schedulesAndValidations";
import type { Flow, Schedule } from "../../api";
import { useTranslation } from "../../i18n";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import { ScheduleForm } from "./ScheduleForm";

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
  const toggleScheduleMutation = useToggleScheduleMutation();
  const [error, setError] = useState<string | null>(null);
  const flowName = (id: string) =>
    flows.find((flow) => flow.id === id)?.name ?? id.slice(0, 8);
  const toggle = async (schedule: Schedule) => {
    setError(null);
    try {
      await toggleScheduleMutation.mutateAsync(schedule);
      await onChanged();
    } catch (error_) {
      setError(String(error_));
    }
  };

  return (
    <section className="schedules">
      <h2>
        <HelpLabel help={t("ui.schedules.title")}>
          {t("ui.schedules.title")}
        </HelpLabel>
      </h2>
      {schedules.length === 0 && (
        <p className="muted">{t("ui.schedules.empty")}</p>
      )}
      {schedules.map((schedule) => (
        <article key={schedule.id} className="schedule-card">
          <strong>
            <HelpLabel help={t("ui.schedules.scheduledFlow")}>
              {t("ui.schedules.scheduledFlow")}
            </HelpLabel>
            : {flowName(schedule.flow_id)}
          </strong>
          <span>
            {schedule.system_id} · {schedule.environment_key} ·{" "}
            {t("ui.schedules.weekdaysAt")} {schedule.local_time}
          </span>
          <span>
            <HelpLabel help={t("ui.schedules.nextRun")}>
              {t("ui.schedules.nextRun")}
            </HelpLabel>{" "}
            {formatDate(schedule.next_run_at)}
          </span>
          {schedule.last_occurrence && (
            <span>
              {t("ui.schedules.last", { status: scheduleStatus(schedule) })}
            </span>
          )}
          <div className="settings-actions">
            <HelpLabel help={t("ui.schedules.pauseResume")}>
              {t("ui.schedules.pauseResume")}
            </HelpLabel>
            <button onClick={() => void toggle(schedule)}>
              {schedule.enabled
                ? t("ui.schedules.pause")
                : t("ui.schedules.resume")}
            </button>
          </div>
        </article>
      ))}
      {error && <div className="error">{error}</div>}
      {flows.length > 0 && (
        <ScheduleForm flows={flows} systemId={systemId} onChanged={onChanged} />
      )}
    </section>
  );
}

function formatDate(value: string) {
  return new Date(value).toLocaleString([], {
    dateStyle: "short",
    timeStyle: "short",
  });
}

function scheduleStatus(schedule: Schedule) {
  const occurrence = schedule.last_occurrence;
  if (!occurrence) return "none";
  if (occurrence.status === "skipped_overlap")
    return `skipped overlap (${occurrence.active_run_id?.slice(0, 8)})`;
  if (typeof occurrence.status === "object") return occurrence.status.run;
  return occurrence.status.replaceAll("_", " ");
}
