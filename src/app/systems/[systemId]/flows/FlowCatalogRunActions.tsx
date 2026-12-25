import { Alert, Button, Group, Stack } from "@mantine/core";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslation } from "../../../../i18n";
import {
  systemFlowPath,
  workspaceSystemFlowPath,
} from "../../../navigation-paths/flow-navigation";
import { runSetupPathForFlow } from "../../../run-setup/run-setup-flow-path";
import { useStartRunMutation } from "../../../queries/flowsAndRuns";
import { systemRunDetailPath } from "../runs/runNavigation";
import { ButtonLink } from "../../../../components/ButtonLink/ButtonLink";

type FlowCatalogRunActionsProperties = {
  flowId: string;
  returnTo: string;
  systemId: string;
  workspaceId: string | undefined;
  workspaceName: string | undefined;
};

export function FlowCatalogRunActions({
  flowId,
  returnTo,
  systemId,
  workspaceId,
  workspaceName,
}: FlowCatalogRunActionsProperties) {
  const { t } = useTranslation();
  const router = useRouter();
  const startRunMutation = useStartRunMutation();
  const [startRunError, setStartRunError] = useState<string | null>(null);
  const flowPath = workspaceId
    ? workspaceSystemFlowPath(workspaceId, systemId, flowId, returnTo)
    : systemFlowPath(workspaceName, flowId, returnTo);
  const runSetupPath = runSetupPathForFlow(workspaceName, flowId, returnTo);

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
    <Stack align="flex-end" gap="xs">
      <Group gap="xs">
        <ButtonLink size="compact-sm" href={flowPath}>
          {t("ui.flow.open")}
        </ButtonLink>
        <Button
          component={Link}
          size="compact-sm"
          href={runSetupPath}
          variant="outline"
        >
          {t("ui.flow.configureRun")}
        </Button>
        <Button
          loading={startRunMutation.isPending}
          onClick={() => {
            void startRun();
          }}
          size="compact-sm"
        >
          {t("ui.coverage.start")}
        </Button>
      </Group>
      {startRunError ? (
        <Alert
          color="red"
          role="alert"
          title={t("ui.system.flowsStartRunFailed")}
        >
          <Stack align="flex-start" gap="xs">
            <span>{startRunError}</span>
            <Button
              loading={startRunMutation.isPending}
              onClick={() => {
                void startRun();
              }}
              variant="light"
            >
              {t("ui.system.flowsStartRunRetry")}
            </Button>
          </Stack>
        </Alert>
      ) : null}
    </Stack>
  );
}
