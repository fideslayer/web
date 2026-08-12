import { Badge, Button, Group, Paper, Stack, Text, Title } from "@mantine/core";
import { Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "../../../i18n";
import { APP_PATHS } from "../../paths";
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

  return (
    <section className="new-system-page" aria-labelledby="new-system-title">
      <Stack className="new-system-page__intro" gap="xs">
        <Group gap="xs">
          <Badge
            c="dark.9"
            color="green"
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
          <Button component={Link} to={APP_PATHS.systemEnvironments(systemId)}>
            {t("ui.system.createEnvironment")}
          </Button>
          <Button component={Link} to={APP_PATHS.newFlow} variant="default">
            {t("ui.system.configureFlow")}
          </Button>
          <Button
            component={Link}
            to={APP_PATHS.system(systemId)}
            variant="subtle"
          >
            {t("ui.system.view")}
          </Button>
        </Stack>
      </Paper>
    </section>
  );
}
