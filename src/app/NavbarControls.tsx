import { useNavigate } from "react-router-dom";
import { workspaceUrlSegment } from "../auth/workspace-url";
import { useTranslation } from "../i18n";
import { CreateMenu } from "../components/CreateMenu/CreateMenu";
import { ProfileMenu } from "../components/ProfileMenu/ProfileMenu";
import { WorkspaceSwitcher } from "../components/WorkspaceSwitcher/WorkspaceSwitcher";
import type { WorkspaceTransferFile } from "../workspaceTransfer";
import { APP_PATHS } from "./paths";

interface NavbarControlsProps {
  activeSystemId: string | null;
  exportWorkspace: () => WorkspaceTransferFile;
  importWorkspace: (snapshot: WorkspaceTransferFile) => Promise<void>;
  isLoading: boolean;
  selectedWorkspaceId: string | null;
  setSelectedSystemId: (systemId: string | null) => void;
  setSelectedWorkspaceId: (workspaceId: string) => void;
  workspaces: { id: string; name: string }[];
}

export function NavbarControls({
  activeSystemId,
  exportWorkspace,
  importWorkspace,
  isLoading,
  selectedWorkspaceId,
  setSelectedSystemId,
  setSelectedWorkspaceId,
  workspaces,
}: NavbarControlsProps) {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <>
      <div className="navbar-utilities">
        <WorkspaceSwitcher
          isLoading={isLoading}
          label={t("app.layout.workspace")}
          selectedWorkspaceId={selectedWorkspaceId}
          workspaces={workspaces}
          onSelect={(workspaceId) => {
            const workspace = workspaces.find(({ id }) => id === workspaceId);
            if (!workspace) return;

            setSelectedWorkspaceId(workspaceId);
            setSelectedSystemId(null);
            void navigate(`/${workspaceUrlSegment(workspace.name)}`);
          }}
        />
      </div>
      <div className="navbar-actions">
        <CreateMenu
          exportWorkspace={exportWorkspace}
          importWorkspace={importWorkspace}
          targetWorkspaceName={
            workspaces.find(({ id }) => id === selectedWorkspaceId)?.name ??
            t("app.layout.workspace")
          }
          newFlowPath={
            activeSystemId && selectedWorkspaceId
              ? APP_PATHS.newSystemFlow(selectedWorkspaceId, activeSystemId)
              : undefined
          }
          newRunPath={APP_PATHS.newRun}
          newReportPath={APP_PATHS.newReport}
          newSystemPath={
            selectedWorkspaceId
              ? APP_PATHS.newSystem(
                  workspaceUrlSegment(
                    workspaces.find(({ id }) => id === selectedWorkspaceId)
                      ?.name ?? "",
                  ),
                )
              : APP_PATHS.home
          }
        />
        <ProfileMenu />
      </div>
    </>
  );
}
