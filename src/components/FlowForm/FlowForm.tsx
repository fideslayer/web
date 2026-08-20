import { Alert, Select, Stack, Text } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import type { Flow } from "../../api";
import { useCreateFlowMutation } from "../../app/queries/flowsAndRuns";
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
  const [skill, setSkill] = useState("");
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
        name: nameFromPrompt(skill),
        skill,
      });
      setSkill("");
      notifications.show({ color: "teal", message: t("ui.flow.created") });
      await onCreated(flow);
    } catch (error_) {
      setError(error_ instanceof Error ? error_.message : String(error_));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)}>
      <Stack>
        <Text fw={600} size="lg">
          {t("ui.flow.new")}
        </Text>
        <MarkdownEditor
          ariaLabel={t("ui.flow.skill")}
          id="flow-prompt"
          minRows={6}
          placeholder={t("ui.flow.skillPlaceholder")}
          required
          value={skill}
          onChange={setSkill}
        />
        <Select
          data={systemRecords.map((system) => ({
            value: system.id,
            label: system.name,
          }))}
          id="flow-system"
          label={t("ui.systemsOverview.system")}
          required
          value={systemId}
          onChange={(value) => setSystemId(value ?? "")}
        />
        {systemRecords.length === 0 ? (
          <Text c="gray.7">{t("ui.systemsOverview.emptyDescription")}</Text>
        ) : null}
        {error ? (
          <Alert color="red" role="alert">
            {error}
          </Alert>
        ) : null}
        <FidesButton
          disabled={busy || systemRecords.length === 0}
          loading={busy}
          type="submit"
        >
          {busy ? t("ui.flow.creating") : t("ui.flow.create")}
        </FidesButton>
      </Stack>
    </form>
  );
}

function nameFromPrompt(prompt: string) {
  return prompt.trim().slice(0, 40);
}
