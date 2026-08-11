import { Select } from "@mantine/core";

type WorkspaceSelectorProperties = {
  disabled: boolean;
  dropdownOpened?: boolean;
  label: string;
  onChange: (workspaceId: string) => void;
  value: string | null;
  workspaceIds: string[];
};

export function WorkspaceSelector({
  disabled,
  dropdownOpened,
  label,
  onChange,
  value,
  workspaceIds,
}: WorkspaceSelectorProperties) {
  return (
    <Select
      data={workspaceIds}
      defaultDropdownOpened={dropdownOpened}
      disabled={disabled}
      label={label}
      value={value}
      onChange={(workspaceId) => {
        if (workspaceId) onChange(workspaceId);
      }}
    />
  );
}
