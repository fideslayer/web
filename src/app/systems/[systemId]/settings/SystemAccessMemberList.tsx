import { Button, Group, Select, Stack, Text } from "@mantine/core";
import { useState } from "react";
import type {
  SystemMember,
  SystemMemberRole,
} from "../../../../systemAccessTypes";
import { useTranslation } from "../../../../i18n";
import { SystemAccessMemberFilters } from "./SystemAccessMemberFilters";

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
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<SystemMemberRole | "all">("all");
  const query = search.trim().toLowerCase();
  const filteredMembers = members.filter(
    (member) =>
      member.user_id.toLowerCase().includes(query) &&
      (role === "all" || member.role === role),
  );

  if (members.length === 0)
    return <Text c="dimmed">{t("ui.system.accessEmpty")}</Text>;

  return (
    <Stack gap="xs">
      <SystemAccessMemberFilters
        search={search}
        role={role}
        roleOptions={roleOptions}
        onSearch={setSearch}
        onRole={setRole}
      />
      <Text role="status" aria-live="polite" c="dimmed">
        {t("ui.system.accessFilterCount", {
          count: String(filteredMembers.length),
          total: String(members.length),
        })}
        {filteredMembers.length === 0
          ? ` ${t("ui.system.accessNoMatches")}`
          : null}
      </Text>
      {filteredMembers.map((member) => (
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
