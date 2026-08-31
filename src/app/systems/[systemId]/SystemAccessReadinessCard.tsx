import { Button, Group, Loader, Stack, Text } from "@mantine/core";
import { Link } from "react-router-dom";
import { useTranslation } from "../../../i18n";
import { useSystemMembersQuery } from "../../queries/systemMembers";
import { systemAccessRoleSummary } from "./systemAccessRoleSummary";

type SystemAccessReadinessCardProperties = {
  settingsPath: string;
  systemId: string;
};

export function SystemAccessReadinessCard({
  settingsPath,
  systemId,
}: SystemAccessReadinessCardProperties) {
  const { t } = useTranslation();
  const membersQuery = useSystemMembersQuery(systemId);
  const memberCount = membersQuery.data?.length ?? 0;
  const roleSummary = systemAccessRoleSummary(membersQuery.data ?? []);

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
          <Stack gap={4}>
            <Text size="sm">
              {memberCount > 0
                ? t("ui.system.accessReadinessCount", {
                    count: String(memberCount),
                  })
                : t("ui.system.accessEmpty")}
            </Text>
            {memberCount > 0 ? (
              <Text c="var(--text)" size="sm">
                {t("ui.system.accessRoleSummary", {
                  managers: String(roleSummary.manager),
                  owners: String(roleSummary.owner),
                  viewers: String(roleSummary.viewer),
                })}
              </Text>
            ) : null}
          </Stack>
        ) : null}
      </div>
      <Link className="use-in-run-link" to={settingsPath}>
        {t("ui.system.accessReview")}
      </Link>
    </div>
  );
}
