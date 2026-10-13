import { Button, Group, NativeSelect, TextInput } from "@mantine/core";
import { useRef } from "react";
import { useTranslation } from "../../../../i18n";
import type { SystemMemberRole } from "../../../../systemAccessTypes";
import { isSystemMemberRole } from "./systemMemberRoles";

type Properties = {
  search: string;
  role: SystemMemberRole | "all";
  roleOptions: { label: string; value: string }[];
  onSearch: (value: string) => void;
  onRole: (value: SystemMemberRole | "all") => void;
};

export function SystemAccessMemberFilters({
  search,
  role,
  roleOptions,
  onSearch,
  onRole,
}: Properties) {
  const { t } = useTranslation();
  const searchInput = useRef<HTMLInputElement>(null);
  return (
    <Group align="end" wrap="wrap">
      <TextInput
        label={t("ui.system.accessSearch")}
        type="search"
        ref={searchInput}
        value={search}
        onChange={(event) => onSearch(event.currentTarget.value)}
      />
      <NativeSelect
        label={t("ui.system.accessFilterRole")}
        data={[
          { value: "all", label: t("ui.system.accessAllRoles") },
          ...roleOptions,
        ]}
        value={role}
        onChange={(event) => {
          const value = event.currentTarget.value;
          if (value === "all" || isSystemMemberRole(value)) onRole(value);
        }}
      />
      <Button
        variant="subtle"
        disabled={!search && role === "all"}
        onClick={() => {
          onSearch("");
          onRole("all");
          searchInput.current?.focus();
        }}
      >
        {t("ui.system.accessClearFilters")}
      </Button>
    </Group>
  );
}
