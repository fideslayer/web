import {
  Button,
  Group,
  Select,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
} from "@mantine/core";
import { useId, useRef, useState } from "react";
import type {
  SystemMember,
  SystemMemberRole,
} from "../../../../systemAccessTypes";
import { useTranslation } from "../../../../i18n";
import { filterSystemMembers } from "./filter-system-members";
import { isSystemMemberRole } from "./systemMemberRoles";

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
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<SystemMemberRole | null>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const resultsId = useId();
  const filteredMembers = filterSystemMembers(members, {
    query,
    role: roleFilter,
  });
  const hasFilters = query.trim().length > 0 || roleFilter !== null;
  const filterRoleOptions = [
    { label: t("ui.system.accessAllRoles"), value: "all" },
    ...roleOptions,
  ];

  if (members.length === 0)
    return <Text c="dimmed">{t("ui.system.accessEmpty")}</Text>;

  return (
    <Stack gap="xs">
      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="xs">
        <TextInput
          ref={searchInput}
          aria-controls={resultsId}
          label={t("ui.system.accessSearchLabel")}
          maxLength={200}
          onChange={(event) => setQuery(event.currentTarget.value)}
          placeholder={t("ui.system.accessSearchPlaceholder")}
          type="search"
          value={query}
        />
        <Select
          aria-controls={resultsId}
          data={filterRoleOptions}
          label={t("ui.system.accessFilterRoleLabel")}
          onChange={(value) =>
            setRoleFilter(isSystemMemberRole(value) ? value : null)
          }
          value={roleFilter ?? "all"}
        />
      </SimpleGrid>
      <Group gap="xs" justify="space-between" wrap="wrap">
        <Text aria-live="polite" role="status" size="sm">
          {filteredMembers.length === 0
            ? t("ui.system.accessNoMatches")
            : t("ui.system.accessFilteredCount", {
                filtered: String(filteredMembers.length),
                total: String(members.length),
              })}
        </Text>
        {hasFilters ? (
          <Button
            onClick={() => {
              setQuery("");
              setRoleFilter(null);
              searchInput.current?.focus();
            }}
            size="xs"
            variant="subtle"
          >
            {t("ui.system.accessClearFilters")}
          </Button>
        ) : null}
      </Group>
      <Stack gap="xs" id={resultsId}>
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
    </Stack>
  );
}
