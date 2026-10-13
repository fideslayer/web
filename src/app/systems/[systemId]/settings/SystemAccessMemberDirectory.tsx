import {
  Button,
  Group,
  NativeSelect,
  Stack,
  Text,
  TextInput,
} from "@mantine/core";
import { useRef, useState, type ComponentProps } from "react";
import { useTranslation } from "../../../../i18n";
import { SystemAccessMemberList } from "./SystemAccessMemberList";
import { isSystemMemberRole } from "./systemMemberRoles";

export function SystemAccessMemberDirectory({
  members,
  ...listProperties
}: ComponentProps<typeof SystemAccessMemberList>) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("all");
  const searchReference = useRef<HTMLInputElement>(null);
  const search = query.trim().toLowerCase();
  const filteredMembers = members.filter(
    (member) =>
      (role === "all" || member.role === role) &&
      member.user_id.toLowerCase().includes(search),
  );

  return (
    <Stack gap="sm">
      <Group align="end" wrap="wrap">
        <TextInput
          ref={searchReference}
          type="search"
          label={t("ui.system.accessSearch")}
          description={t("ui.system.accessSearchDescription")}
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
          style={{ flex: "1 1 14rem", minWidth: 0 }}
        />
        <NativeSelect
          label={t("ui.system.accessFilterRole")}
          data={[
            { value: "all", label: t("ui.system.accessAllRoles") },
            ...listProperties.roleOptions,
          ]}
          value={role}
          onChange={(event) => {
            const nextRole = event.currentTarget.value;
            if (nextRole === "all" || isSystemMemberRole(nextRole))
              setRole(nextRole);
          }}
          style={{ flex: "1 1 10rem", minWidth: 0 }}
        />
        <Button
          variant="default"
          disabled={query === "" && role === "all"}
          onClick={() => {
            setQuery("");
            setRole("all");
            searchReference.current?.focus();
          }}
        >
          {t("ui.system.accessClearFilters")}
        </Button>
      </Group>
      <Text
        size="sm"
        role="status"
        aria-label={t("ui.system.accessSearch")}
        aria-live="polite"
        aria-atomic="true"
      >
        {t("ui.system.accessResults", {
          count: String(filteredMembers.length),
          total: String(members.length),
        })}
      </Text>
      {members.length > 0 && filteredMembers.length === 0 ? (
        <div>
          <Text fw={600}>{t("ui.system.accessNoMatches")}</Text>
          <Text c="dimmed">{t("ui.system.accessNoMatchesDescription")}</Text>
        </div>
      ) : (
        <SystemAccessMemberList {...listProperties} members={filteredMembers} />
      )}
    </Stack>
  );
}
