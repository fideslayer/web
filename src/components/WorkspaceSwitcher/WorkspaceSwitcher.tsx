import { Menu } from "@mantine/core";
import { Check, ChevronDown, Plus, Settings } from "lucide-react";
import Link from "next/link";
import { APP_PATHS } from "../../app/paths";
import { useAuthSession } from "../../auth/session/auth-session-context";
import { workspaceUrlSegment } from "../../auth/workspace/workspace-url";
import { useTranslation } from "../../i18n";
import { menuPanelClassNames } from "../MenuPanel/menuPanelClassNames";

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

// Figma Workspace panel (466:228): current workspace with a check, Workspace settings, Create workspace.
export function WorkspaceSwitcher({
  isLoading,
  label,
  onSelect,
  selectedWorkspaceId,
  workspaces,
}: WorkspaceSwitcherProps) {
  const { t } = useTranslation();
  const authSession = useAuthSession();
  const selected = workspaces.find(({ id }) => id === selectedWorkspaceId);
  // An empty slug would build "//settings", an off-site link, so hide the item.
  const slug = selected ? workspaceUrlSegment(selected.name) : "";

  return (
    <Menu
      classNames={menuPanelClassNames}
      disabled={isLoading || workspaces.length === 0}
      offset={10}
      position="bottom-start"
    >
      <Menu.Target>
        <button aria-label={label} className="workspace-switcher" type="button">
          <span>{selected?.name ?? ""}</span>
          <ChevronDown aria-hidden="true" size={12} />
        </button>
      </Menu.Target>
      <Menu.Dropdown aria-label={label}>
        <Menu.Label>{label}</Menu.Label>
        {workspaces.map(({ id, name }) => (
          <Menu.Item
            key={id}
            aria-current={id === selectedWorkspaceId ? "true" : undefined}
            leftSection={
              id === selectedWorkspaceId ? (
                <Check aria-hidden="true" size={16} />
              ) : (
                <span aria-hidden="true" />
              )
            }
            onClick={() => onSelect(id)}
          >
            {name}
          </Menu.Item>
        ))}
        <Menu.Divider />
        {slug ? (
          <Menu.Item
            component={Link}
            href={APP_PATHS.settings(slug)}
            leftSection={<Settings aria-hidden="true" size={16} />}
          >
            {t("app.layout.workspaceSettings")}
          </Menu.Item>
        ) : null}
        {authSession ? (
          <Menu.Item
            component={Link}
            href={APP_PATHS.newWorkspace(authSession.userId)}
            leftSection={<Plus aria-hidden="true" size={16} />}
          >
            {t("ui.settings.createWorkspace")}
          </Menu.Item>
        ) : null}
      </Menu.Dropdown>
    </Menu>
  );
}
