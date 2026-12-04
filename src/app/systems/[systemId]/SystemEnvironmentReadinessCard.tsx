import { Button, Group, Loader, Stack, Text } from "@mantine/core";
import Link from "next/link";
import { useTranslation } from "../../../i18n";
import { environmentsReadinessForms, pluralKey } from "../../../i18n/plurals";
import { useEnvironmentPromptsQuery } from "../../queries/systems";

type SystemEnvironmentReadinessCardProperties = {
  environmentsPath: string;
  systemId: string;
};

export function SystemEnvironmentReadinessCard({
  environmentsPath,
  systemId,
}: SystemEnvironmentReadinessCardProperties) {
  const { locale, t } = useTranslation();
  const environmentsQuery = useEnvironmentPromptsQuery();
  const environmentCount = (environmentsQuery.data ?? []).filter(
    (environment) =>
      environment.systemId === systemId &&
      environment.name.trim() &&
      environment.prompt.trim(),
  ).length;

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
          <Text size="sm">
            {environmentCount > 0
              ? t(
                  pluralKey(
                    locale,
                    environmentCount,
                    environmentsReadinessForms,
                  ),
                  {
                    count: String(environmentCount),
                  },
                )
              : t("ui.system.environmentsReadinessNone")}
          </Text>
        ) : null}
      </div>
      <Link className="use-in-run-link" href={environmentsPath}>
        {t("ui.system.environmentsReview")}
      </Link>
    </div>
  );
}
