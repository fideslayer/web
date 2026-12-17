import { Alert, Button, Stack } from "@mantine/core";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslation } from "../../../i18n";
import { runSetupPathForFlow } from "../../run-setup/run-setup-flow-path";
import { useStartRunMutation } from "../../queries/flowsAndRuns";
import { systemRunDetailPath } from "../../systems/[systemId]/runs/runNavigation";

type FlowRunActionProps = {
  flowId: string;
  systemId: string;
  workspaceName: string | undefined;
};

export function FlowRunAction({
  flowId,
  systemId,
  workspaceName,
}: FlowRunActionProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const startRunMutation = useStartRunMutation();
  const runSetupPath = runSetupPathForFlow(workspaceName, flowId);
  const [startRunError, setStartRunError] = useState<string | null>(null);

  async function startRun() {
    setStartRunError(null);
    try {
      const run = await startRunMutation.mutateAsync({ flowId });
      void router.push(systemRunDetailPath(workspaceName, systemId, run.id));
    } catch (error_) {
      setStartRunError(
        error_ instanceof Error ? error_.message : String(error_),
      );
    }
  }

  return (
    <Stack align="flex-start" gap="xs">
      <Button
        component={Link}
        href={runSetupPath}
        type="button"
        variant="outline"
      >
        {t("ui.flow.configureRun")}
      </Button>
      <Button
        loading={startRunMutation.isPending}
        type="button"
        onClick={() => void startRun()}
      >
        {t("ui.coverage.start")}
      </Button>
      {startRunError ? (
        <Alert color="red" role="alert" title={t("ui.flow.runStartFailed")}>
          <Stack align="flex-start" gap="xs">
            <span>{startRunError}</span>
            <Button
              loading={startRunMutation.isPending}
              onClick={() => void startRun()}
              variant="light"
            >
              {t("ui.flow.runStartRetry")}
            </Button>
          </Stack>
        </Alert>
      ) : null}
    </Stack>
  );
}
