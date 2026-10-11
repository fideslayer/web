import { Button, Group, Select, Stack, Text, TextInput } from "@mantine/core";
import { useRef, useState } from "react";
import type { SystemMember } from "../../../../systemAccessTypes";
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
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<string | null>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const query = search.trim().toLowerCase();
  const filteredMembers = members.filter(
    (member) =>
      member.user_id.toLowerCase().includes(query) &&
      (!role || member.role === role),
  );

  if (members.length === 0)
    return <Text c="dimmed">{t("ui.system.accessEmpty")}</Text>;

  return (
    <Stack gap="xs">
      <TextInput
        label={t("ui.system.accessSearch")}
        onChange={(event) => setSearch(event.currentTarget.value)}
        ref={searchInput}
        type="search"
        value={search}
      />
      <Select
        clearable
        clearButtonProps={{ "aria-label": t("ui.system.accessAllRoles") }}
        data={roleOptions}
        label={t("ui.system.accessFilterRole")}
        onChange={setRole}
        placeholder={t("ui.system.accessAllRoles")}
        value={role}
      />
      <Text aria-live="polite" size="sm">
        {t("ui.system.accessSearchCount", {
          count: String(filteredMembers.length),
          total: String(members.length),
        })}
      </Text>
      {search || role ? (
        <Button
          onClick={() => {
            setSearch("");
            setRole(null);
            searchInput.current?.focus();
          }}
          variant="subtle"
        >
          {t("ui.system.accessClearFilters")}
        </Button>
      ) : null}
      {filteredMembers.length === 0 ? (
        <Text c="dimmed">{t("ui.system.accessNoMatches")}</Text>
      ) : null}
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
