import { Button, Group } from "@mantine/core";
import { runApi } from "../../apiRuns";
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
  if (run.status !== "ready") return null;

  const executeLocally = async () => {
    try {
      await runApi.executeRun(run.id, "local_agent");
      onChanged();
    } catch (cause) {
      onError(String(cause));
    }
  };

  return (
    <Group>
      <Button color="green" onClick={() => void executeLocally()}>
        {t("ui.runs.executeLocal")}
      </Button>
      <Button disabled title={t("ui.runs.remoteDisabled")} variant="default">
        {t("ui.runs.executeRemote")}
      </Button>
    </Group>
  );
}
