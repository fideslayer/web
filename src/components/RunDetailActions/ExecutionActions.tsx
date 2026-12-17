import { Button, Group } from "@mantine/core";
import { useState } from "react";
import { runApi } from "../../api-modules/apiRuns";
import type { Run } from "../../api";
import { useTranslation } from "../../i18n";

export function ExecutionActions({
  run,
  onChanged,
  onError,
}: {
  run: Run;
  onChanged: () => void;
  onError: (message: string) => void;
}) {
  const { t } = useTranslation();
  const [executing, setExecuting] = useState(false);
  if (run.status !== "ready") return null;

  const execute = async (executionTarget: "local_agent" | "remote") => {
    setExecuting(true);
    try {
      await runApi.executeRun(run.id, executionTarget);
      onChanged();
    } catch (error) {
      onError(String(error));
    } finally {
      setExecuting(false);
    }
  };

  return (
    <Group>
      <Button
        color="green"
        disabled={executing}
        loading={executing}
        onClick={() => void execute("local_agent")}
      >
        {t("ui.runs.executeLocal")}
      </Button>
      <Button
        disabled={executing}
        loading={executing}
        onClick={() => void execute("remote")}
        variant="default"
      >
        {t("ui.runs.executeRemote")}
      </Button>
    </Group>
  );
}
