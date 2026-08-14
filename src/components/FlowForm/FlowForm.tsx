import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { notifications } from "@mantine/notifications";
import { useCreateFlowMutation } from "../../app/queries/flowsAndRuns";
import type { Flow } from "../../api";
import { useTranslation } from "../../i18n";
import type { SystemRecord } from "../../systems";
import { FidesButton } from "../FidesButton/FidesButton";
import { MarkdownEditor } from "../MarkdownEditor/MarkdownEditor";

type FlowFormProperties = {
  onCreated: (flow: Flow) => Promise<void> | void;
  selectedSystemId?: string | null;
  systemRecords: SystemRecord[];
};

export function FlowForm({
  onCreated,
  selectedSystemId,
  systemRecords,
}: FlowFormProperties) {
  const { t } = useTranslation();
  const createFlowMutation = useCreateFlowMutation();
  const [systemId, setSystemId] = useState("");
  const [goal, setGoal] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setSystemId((current) => {
      if (systemRecords.some((system) => system.id === current)) return current;
      if (
        selectedSystemId &&
        systemRecords.some((system) => system.id === selectedSystemId)
      )
        return selectedSystemId;
      return systemRecords[0]?.id ?? "";
    });
  }, [selectedSystemId, systemRecords]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const flow = await createFlowMutation.mutateAsync({
        system_id: systemId,
        name: nameFromPrompt(goal),
        site_url: "",
        goal,
      });
      setGoal("");
      notifications.show({
        color: "teal",
        message: t("ui.flow.created"),
      });
      await onCreated(flow);
    } catch (error_) {
      setError(error_ instanceof Error ? error_.message : String(error_));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={(event) => {
        void submit(event);
      }}
    >
      <h2>{t("ui.flow.new")}</h2>
      <label htmlFor="flow-system">{t("ui.systemsOverview.system")}</label>
      <select
        id="flow-system"
        required
        value={systemId}
        onChange={(event) => {
          setSystemId(event.target.value);
        }}
      >
        {systemRecords.map((system) => (
          <option key={system.id} value={system.id}>
            {system.name}
          </option>
        ))}
      </select>
      {systemRecords.length === 0 ? (
        <p className="muted">{t("ui.systemsOverview.emptyDescription")}</p>
      ) : null}

      <label htmlFor="flow-prompt">{t("ui.coverage.goal")}</label>
      <MarkdownEditor
        ariaLabel={t("ui.coverage.goal")}
        id="flow-prompt"
        placeholder={t("ui.flow.goalPlaceholder")}
        value={goal}
        required
        minRows={6}
        onChange={setGoal}
      />

      {error ? (
        <div className="error" role="alert">
          {error}
        </div>
      ) : null}
      <FidesButton
        disabled={busy || systemRecords.length === 0}
        loading={busy}
        type="submit"
      >
        {busy ? t("ui.flow.creating") : t("ui.flow.create")}
      </FidesButton>
    </form>
  );
}

function nameFromPrompt(prompt: string) {
  return prompt.trim().slice(0, 40);
}
