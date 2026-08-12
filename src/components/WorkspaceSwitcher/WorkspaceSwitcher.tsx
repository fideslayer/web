import { Select } from "@mantine/core";

type WorkspaceSwitcherWorkspace = {
  id: string;
  name: string;
};

export type WorkspaceSwitcherProps = {
  isLoading: boolean;
  onSelect: (workspaceId: string) => void;
  selectedWorkspaceId: string | null;
  workspaces: WorkspaceSwitcherWorkspace[];
  label: string;
};

export function WorkspaceSwitcher({
  isLoading,
  label,
  onSelect,
  selectedWorkspaceId,
  workspaces,
}: WorkspaceSwitcherProps) {
  return (
    <Select
      aria-label={label}
      className="workspace-switcher"
      data={workspaces.map(({ id, name }) => ({ value: id, label: name }))}
      disabled={isLoading || workspaces.length === 0}
      label={label}
      size="sm"
      value={selectedWorkspaceId}
      onChange={(workspaceId) => {
        if (workspaceId) onSelect(workspaceId);
      }}
    />
  );
}
