import { Button, Group, Select, Stack, Text, TextInput } from "@mantine/core";
import { useEffect, useId, useRef, useState } from "react";
import type { SystemMember } from "../../../../systemAccessTypes";
import { useTranslation } from "../../../../i18n";

type SystemAccessMemberListProperties = {
  isSaving: boolean;
  members: SystemMember[];
  onRemove: (userId: string) => void;
  onUpdateRole: (userId: string, role: string | null) => void;
  roleOptions: { label: string; value: string }[];
  systemId: string;
};

export function SystemAccessMemberList({
  isSaving,
  members,
  onRemove,
  onUpdateRole,
  roleOptions,
  systemId,
}: SystemAccessMemberListProperties) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const resultsId = useId();
  const normalizedQuery = query.trim().toLowerCase();
  const filteredMembers = members.filter((member) =>
    member.user_id.toLowerCase().includes(normalizedQuery),
  );

  useEffect(() => setQuery(""), [systemId]);

  if (members.length === 0)
    return <Text c="dimmed">{t("ui.system.accessEmpty")}</Text>;

  return (
    <Stack gap="xs">
      <TextInput
        ref={input}
        aria-controls={resultsId}
        label={t("ui.system.accessSearch")}
        onChange={(event) => setQuery(event.currentTarget.value)}
        type="search"
        value={query}
      />
      <Text aria-live="polite" role="status">
        {filteredMembers.length === 0
          ? t("ui.system.accessNoMatches")
          : t("ui.system.accessSearchCount", {
              total: String(members.length),
              visible: String(filteredMembers.length),
            })}
      </Text>
      {query.length > 0 ? (
        <Button
          onClick={() => {
            setQuery("");
            input.current?.focus();
          }}
          variant="light"
          w="fit-content"
        >
          {t("ui.system.accessClearSearch")}
        </Button>
      ) : null}
      <Stack gap="xs" id={resultsId}>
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
    </Stack>
  );
}
