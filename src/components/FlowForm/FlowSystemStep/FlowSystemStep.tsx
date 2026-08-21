import { Select, Stack, Text } from "@mantine/core";
import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { APP_PATHS } from "../../../app/paths";
import { useWorkspaceContext } from "../../../auth/workspace-context";
import { useTranslation } from "../../../i18n";
import type { SystemRecord } from "../../../systems";
import { FidesButton } from "../../FidesButton/FidesButton";

type FlowSystemStepProperties = {
  selectedSystemId?: string | null;
  systemRecords: SystemRecord[];
};

export function FlowSystemStep({
  selectedSystemId,
  systemRecords,
}: FlowSystemStepProperties) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { selectedWorkspaceId } = useWorkspaceContext();
  const [systemId, setSystemId] = useState("");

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

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (selectedWorkspaceId)
      void navigate(APP_PATHS.newSystemFlow(selectedWorkspaceId, systemId));
  }

  return (
    <form onSubmit={submit}>
      <Stack>
        <Select
          data={systemRecords.map((system) => ({
            value: system.id,
            label: system.name,
          }))}
          label={t("ui.systemsOverview.system")}
          required
          value={systemId}
          onChange={(value) => setSystemId(value ?? "")}
        />
        {systemRecords.length === 0 ? (
          <Text className="muted">
            {t("ui.systemsOverview.emptyDescription")}
          </Text>
        ) : null}
        <FidesButton disabled={systemRecords.length === 0} type="submit">
          {t("wf.setup.continue")}
        </FidesButton>
      </Stack>
    </form>
  );
}
