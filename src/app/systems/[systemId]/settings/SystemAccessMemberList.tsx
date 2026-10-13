import { Button, Group, Select, Stack, Text } from "@mantine/core";
import type {
  SystemMember,
  SystemMemberRole,
} from "../../../../systemAccessTypes";
import { useTranslation } from "../../../../i18n";

type SystemAccessMemberListProperties = {
  isSaving: boolean;
  members: SystemMember[];
  onRemove: (userId: string) => void;
  onUpdateRole: (userId: string, role: string | null) => void;
  roleOptions: { label: string; value: string }[];
};

export function SystemAccessMemberList({
  isSaving,
  members,
  onRemove,
  onUpdateRole,
  roleOptions,
}: SystemAccessMemberListProperties) {
  const { t } = useTranslation();

  if (members.length === 0)
    return <Text c="dimmed">{t("ui.system.accessEmpty")}</Text>;

  return (
    <Stack gap="xs">
      {members.map((member) => (
        <Group
          align="end"
          justify="space-between"
          key={member.user_id}
          wrap="wrap"
        >
          <Text fw={600} style={{ overflowWrap: "anywhere", minWidth: 0 }}>
            {member.user_id}
          </Text>
          <Group align="end" wrap="wrap">
            <Select
              aria-label={t("ui.system.accessRoleFor", {
                userId: member.user_id,
              })}
              data={roleOptions}
              disabled={isSaving}
              onChange={(role) => onUpdateRole(member.user_id, role)}
              value={member.role}
            />
            <Button
              color="red"
              disabled={isSaving}
              onClick={() => onRemove(member.user_id)}
              variant="subtle"
            >
              {t("ui.system.accessRemove")}
            </Button>
          </Group>
        </Group>
      ))}
    </Stack>
  );
}
