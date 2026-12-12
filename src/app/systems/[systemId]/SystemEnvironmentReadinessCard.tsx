import { Button, Group, Loader, Stack, Text } from "@mantine/core";
import Link from "next/link";
import { useTranslation } from "../../../i18n";
import { useEnvironmentPromptsQuery } from "../../queries/systems";
import { systemEnvironmentTargets } from "./systemEnvironmentTargets";

type SystemEnvironmentReadinessCardProperties = {
  environmentsPath: string;
  systemId: string;
};

export function SystemEnvironmentReadinessCard({
  environmentsPath,
  systemId,
}: SystemEnvironmentReadinessCardProperties) {
  const { t } = useTranslation();
  const environmentsQuery = useEnvironmentPromptsQuery();
  const environments = environmentsQuery.data ?? [];
  const environmentCount = environments.filter(
    (environment) =>
      environment.systemId === systemId &&
      environment.name.trim() &&
      environment.prompt.trim(),
  ).length;
  const targets = systemEnvironmentTargets(environments, systemId);
  const additionalTargetCount = environmentCount - targets.length;

  return (
    <div className="settings-card settings-link-card">
      <div>
        <h3>{t("ui.system.environments")}</h3>
        <p className="muted">{t("ui.system.environmentsDescription")}</p>
        {environmentsQuery.isPending ? (
          <Group aria-live="polite" gap="xs">
            <Loader size="sm" />
            <Text c="var(--fl-color-text-default)">
              {t("ui.system.environmentsReadinessLoading")}
            </Text>
          </Group>
        ) : null}
        {environmentsQuery.isError ? (
          <Stack align="flex-start" gap="xs">
            <Text c="red" role="alert">
              {t("ui.system.environmentsReadinessUnavailable")}
            </Text>
            <Button
              onClick={() => void environmentsQuery.refetch()}
              variant="light"
            >
              {t("ui.system.retry")}
            </Button>
          </Stack>
        ) : null}
        {!environmentsQuery.isPending && !environmentsQuery.isError ? (
          <Stack gap={4}>
            <Text size="sm">
              {environmentCount > 0
                ? t("ui.system.environmentsReadinessCount", {
                    count: String(environmentCount),
                  })
                : t("ui.system.environmentsReadinessNone")}
            </Text>
            {targets.length > 0 ? (
              <Text size="sm">
                {t("ui.system.environmentsReadinessTargets", {
                  names: targets.join(", "),
                })}
              </Text>
            ) : null}
            {additionalTargetCount > 0 ? (
              <Text size="sm">
                {t("ui.system.environmentsReadinessMore", {
                  count: String(additionalTargetCount),
                })}
              </Text>
            ) : null}
          </Stack>
        ) : null}
      </div>
      <Link className="use-in-run-link" href={environmentsPath}>
        {t("ui.system.environmentsReview")}
      </Link>
    </div>
  );
}
