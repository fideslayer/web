import { Button, Group, Select, TextInput } from "@mantine/core";
import type { SystemMemberRole } from "../../../../system-access/systemAccessTypes";
import { useTranslation } from "../../../../i18n";

type SystemAccessMemberFormProperties = {
  isSaving: boolean;
  onAdd: () => void;
  onRoleChange: (role: string | null) => void;
  onUserIdChange: (userId: string) => void;
  role: SystemMemberRole;
  roleOptions: { label: string; value: string }[];
  userId: string;
};

export function SystemAccessMemberForm({
  isSaving,
  onAdd,
  onRoleChange,
  onUserIdChange,
  role,
  roleOptions,
  userId,
}: SystemAccessMemberFormProperties) {
  const { t } = useTranslation();

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onAdd();
      }}
    >
      <Group align="end" wrap="wrap">
        <TextInput
          aria-describedby="system-access-description"
          label={t("ui.system.accessUserIdLabel")}
          onChange={(event) => {
            onUserIdChange(event.currentTarget.value);
          }}
          placeholder={t("ui.system.accessUserIdPlaceholder")}
          value={userId}
        />
        <Select
          data={roleOptions}
          label={t("ui.system.accessRoleLabel")}
          onChange={onRoleChange}
          value={role}
        />
        <Button
          disabled={!userId.trim() || isSaving}
          loading={isSaving}
          type="submit"
        >
          {t("ui.system.accessAdd")}
        </Button>
      </Group>
    </form>
  );
}
