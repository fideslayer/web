import { useState } from "react";
import { Select } from "@mantine/core";
import { useCreateSystemScheduleMutation } from "../../app/queries/schedulesAndValidations";
import type { Flow } from "../../api";
import { useTranslation } from "../../i18n";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";

export function ScheduleForm({
  flows,
  systemId,
  onChanged,
}: {
  flows: Flow[];
  systemId: string;
  onChanged: () => Promise<void> | void;
}) {
  const { t } = useTranslation();
  const createScheduleMutation = useCreateSystemScheduleMutation();
  const environmentKeys = [
    ...new Set(flows.flatMap((flow) => Object.keys(flow.environments ?? {}))),
  ];
  const [flowId, setFlowId] = useState("");
  const [environmentKey, setEnvironmentKey] = useState(
    environmentKeys[0] ?? "dev",
  );
  const [localTime, setLocalTime] = useState("09:00");
  const [timezone, setTimezone] = useState(defaultTimezone());
  const [error, setError] = useState<string | null>(null);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    try {
      await createScheduleMutation.mutateAsync({
        systemId,
        schedule: {
          flow_id: flowId,
          environment_key: environmentKey,
          local_time: localTime,
          timezone,
        },
      });
      await onChanged();
    } catch (error_) {
      setError(String(error_));
    }
  };

  return (
    <form
      className="schedule-form"
      onSubmit={(event) => {
        void submit(event);
      }}
    >
      <label>
        <HelpLabel help={t("ui.schedules.systemFlow")}>
          {t("ui.schedules.systemFlow")}
        </HelpLabel>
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
        <HelpLabel help={t("ui.schedules.environmentKey")}>
          {t("ui.schedules.environmentKey")}
        </HelpLabel>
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
        <HelpLabel help={t("ui.schedules.localTime")}>
          {t("ui.schedules.localTime")}
        </HelpLabel>
        <input
          type="time"
          value={localTime}
          onChange={(event) => setLocalTime(event.target.value)}
        />
      </label>
      <label>
        <HelpLabel help={t("ui.schedules.timezone")}>
          {t("ui.schedules.timezone")}
        </HelpLabel>
        <input
          value={timezone}
          onChange={(event) => setTimezone(event.target.value)}
        />
      </label>
      {error && <div className="error">{error}</div>}
      <HelpLabel help={t("ui.schedules.action")}>
        {t("ui.schedules.action")}
      </HelpLabel>
      <button type="submit">{t("ui.schedules.submit")}</button>
    </form>
  );
}

function defaultTimezone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}
