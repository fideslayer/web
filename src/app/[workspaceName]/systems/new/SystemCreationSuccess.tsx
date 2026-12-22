import { Badge, Button, Group, Paper, Stack, Text, Title } from "@mantine/core";
import { Sparkles } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useTranslation } from "../../../../i18n";
import { newSystemFlowPath } from "../../../navigation-paths/flow-navigation";
import { APP_PATHS } from "../../../paths";
import { useWorkspaceContext } from "../../../../auth/workspace-context";
import { workspaceIdForRoute } from "../../../workspace-routing/route-workspace";
import "./page.css";

type SystemCreationSuccessProperties = {
  alreadyExisted?: boolean;
  systemId: string;
};

export function SystemCreationSuccess({
  alreadyExisted = false,
  systemId,
}: SystemCreationSuccessProperties) {
  const { t } = useTranslation();
  const { workspaceName } = useParams<Record<string, string>>() ?? {};
  const { selectedWorkspaceId, workspaces } = useWorkspaceContext();
  const workspaceId = workspaceIdForRoute({
    selectedWorkspaceId,
    workspaceName,
    workspaces,
  });
  const flowCreationPath = newSystemFlowPath(
    workspaceName,
    workspaceId,
    systemId,
  );

  return (
    <section className="new-system-page" aria-labelledby="new-system-title">
      <Stack className="new-system-page__intro" gap="xs">
        <Group gap="xs">
          <Badge
            bg="var(--fl-color-status-success-bg)"
            c="var(--fl-color-status-success-text)"
            leftSection={<Sparkles aria-hidden="true" size={12} />}
            variant="light"
          >
            {t(
              alreadyExisted ? "ui.system.alreadyExists" : "ui.system.created",
            )}
          </Badge>
        </Group>
        <Title id="new-system-title" order={2}>
          {t(
            alreadyExisted
              ? "ui.system.alreadyExistsTitle"
              : "ui.system.nextSteps",
          )}
        </Title>
        <Text className="new-system-page__description" maw={640}>
          {t(
            alreadyExisted
              ? "ui.system.alreadyExistsDescription"
              : "ui.system.nextStepsDescription",
          )}
        </Text>
      </Stack>

      <Paper className="new-system-page__card" p="xl" radius="lg" withBorder>
        <Stack gap="md">
          <Button
            component={Link}
            href={
              workspaceName
                ? APP_PATHS.workspaceSystemEnvironments(workspaceName, systemId)
                : APP_PATHS.systemEnvironments(systemId)
            }
          >
            {t("ui.system.createEnvironment")}
          </Button>
          <Button
            component={Link}
            disabled={!flowCreationPath}
            href={flowCreationPath ?? APP_PATHS.home}
            variant="default"
            // screenshot-policy: nonvisual-navigation-rewire
          >
            {t("ui.system.configureFlow")}
          </Button>
          <Button
            component={Link}
            href={
              workspaceName
                ? APP_PATHS.workspaceSystem(workspaceName, systemId)
                : APP_PATHS.system(systemId)
            }
            variant="subtle"
          >
            {t("ui.system.view")}
          </Button>
        </Stack>
      </Paper>
    </section>
  );
}
