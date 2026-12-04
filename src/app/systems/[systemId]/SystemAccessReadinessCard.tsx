import { Button, Group, Loader, Stack, Text } from "@mantine/core";
import Link from "next/link";
import { useTranslation } from "../../../i18n";
import { accessReadinessForms, pluralKey } from "../../../i18n/plurals";
import { useSystemMembersQuery } from "../../queries/systemMembers";

type SystemAccessReadinessCardProperties = {
  settingsPath: string;
  systemId: string;
};

export function SystemAccessReadinessCard({
  settingsPath,
  systemId,
}: SystemAccessReadinessCardProperties) {
  const { locale, t } = useTranslation();
  const membersQuery = useSystemMembersQuery(systemId);
  const memberCount = membersQuery.data?.length ?? 0;

  return (
    <div className="settings-card settings-link-card">
      <div>
        <h3>{t("ui.system.accessTitle")}</h3>
        <p className="muted">{t("ui.system.accessDescription")}</p>
        {membersQuery.isPending ? (
          <Group aria-live="polite" gap="xs">
            <Loader size="sm" />
            <Text c="dimmed">{t("ui.system.accessReadinessLoading")}</Text>
          </Group>
        ) : null}
        {membersQuery.isError ? (
          <Stack align="flex-start" gap="xs">
            <Text c="red" role="alert">
              {t("ui.system.accessReadinessUnavailable")}
            </Text>
            <Button onClick={() => void membersQuery.refetch()} variant="light">
              {t("ui.system.retry")}
            </Button>
          </Stack>
        ) : null}
        {!membersQuery.isPending && !membersQuery.isError ? (
          <Text size="sm">
            {memberCount > 0
              ? t(pluralKey(locale, memberCount, accessReadinessForms), {
                  count: String(memberCount),
                })
              : t("ui.system.accessEmpty")}
          </Text>
        ) : null}
      </div>
      <Link className="use-in-run-link" href={settingsPath}>
        {t("ui.system.accessReview")}
      </Link>
    </div>
  );
}
