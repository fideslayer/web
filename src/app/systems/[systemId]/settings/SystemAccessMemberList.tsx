import {
  Button,
  Group,
  Select,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
} from "@mantine/core";
import { useRef, useState } from "react";
import type {
  SystemMember,
  SystemMemberRole,
} from "../../../../systemAccessTypes";
import { useTranslation } from "../../../../i18n";
import { filterSystemAccessMembers } from "./filterSystemAccessMembers";

type SystemAccessMemberListProperties = {
  isSaving: boolean;
  members: SystemMember[];
  onRemove: (userId: string) => void;
  onUpdateRole: (userId: string, role: string | null) => void;
  roleOptions: { label: string; value: string }[];
};

type MemberRoleFilter = SystemMemberRole | "all";

export function SystemAccessMemberList({
  isSaving,
  members,
  onRemove,
  onUpdateRole,
  roleOptions,
}: SystemAccessMemberListProperties) {
  const { t } = useTranslation();
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<MemberRoleFilter>("all");
  const filteredMembers = filterSystemAccessMembers(members, query, roleFilter);
  const hasFilters = Boolean(query) || roleFilter !== "all";
  const clearFilters = () => {
    setQuery("");
    setRoleFilter("all");
    searchRef.current?.focus();
  };

  if (members.length === 0)
    return <Text c="dimmed">{t("ui.system.accessEmpty")}</Text>;

  return (
    <Stack gap="md">
      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
        <TextInput
          ref={searchRef}
          label={t("ui.system.accessSearchLabel")}
          onChange={(event) => setQuery(event.currentTarget.value)}
          placeholder={t("ui.system.accessSearchPlaceholder")}
          value={query}
        />
        <Select
          data={[
            { label: t("ui.system.accessRoleFilterAll"), value: "all" },
            ...roleOptions,
          ]}
          label={t("ui.system.accessRoleFilterLabel")}
          onChange={(value) => {
            if (
              value === "all" ||
              value === "owner" ||
              value === "manager" ||
              value === "viewer"
            )
              setRoleFilter(value);
          }}
          value={roleFilter}
        />
      </SimpleGrid>
      <Group gap="xs">
        <Text aria-live="polite" role="status" size="sm">
          {t("ui.system.accessResultCount", {
            filtered: String(filteredMembers.length),
            total: String(members.length),
          })}
        </Text>
        {hasFilters ? (
          <Button onClick={clearFilters} size="xs" variant="subtle">
            {t("ui.system.accessClearFilters")}
          </Button>
        ) : null}
      </Group>
      {filteredMembers.length === 0 ? (
        <Text c="dimmed">{t("ui.system.accessSearchEmpty")}</Text>
      ) : (
        <Stack gap="xs">
          {filteredMembers.map((member) => (
            <Group
              align="end"
              justify="space-between"
              key={member.user_id}
              wrap="wrap"
            >
              <Text fw={600} style={{ overflowWrap: "anywhere" }}>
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
      )}
    </Stack>
  );
}
