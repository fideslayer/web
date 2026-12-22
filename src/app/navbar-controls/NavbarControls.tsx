import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@mantine/core";
import { workspaceUrlSegment } from "../../auth/workspace/workspace-url";
import { useTranslation } from "../../i18n";
import { CreateMenu } from "../../components/CreateMenu/CreateMenu";
import { ProfileMenu } from "../../components/ProfileMenu/ProfileMenu";
import { WorkspaceSwitcher } from "../../components/WorkspaceSwitcher/WorkspaceSwitcher";
import type { RegistryWorkspaceImportPlan } from "../../workspace-import/workspaceImportPlan";
import { APP_PATHS } from "../paths";
import { runSetupPathForSystem } from "../runs/new/run-setup-system-path";
import { systemReportCreationPathForSystem } from "../navigation-paths/system-report-navigation";

interface NavbarControlsProps {
  activeSystemId: string | null;
  decideWorkspaceImport: (
    planId: string,
    decision: "approve" | "deny",
  ) => Promise<unknown>;
  exportWorkspace: () => Promise<unknown>;
  planWorkspaceImport: (
    document: unknown,
  ) => Promise<RegistryWorkspaceImportPlan>;
  isLoading: boolean;
  selectedWorkspaceId: string | null;
  setSelectedSystemId: (systemId: string | null) => void;
  setSelectedWorkspaceId: (workspaceId: string) => void;
  workspaces: { id: string; name: string }[];
}

export function NavbarControls({
  activeSystemId,
  decideWorkspaceImport,
  exportWorkspace,
  planWorkspaceImport,
  isLoading,
  selectedWorkspaceId,
  setSelectedSystemId,
  setSelectedWorkspaceId,
  workspaces,
}: NavbarControlsProps) {
  const router = useRouter();
  const { t } = useTranslation();
  const selectedWorkspace = workspaces.find(
    ({ id }) => id === selectedWorkspaceId,
  );
  const newRunPath = selectedWorkspace
    ? activeSystemId
      ? runSetupPathForSystem(selectedWorkspace.name, activeSystemId)
      : APP_PATHS.workspaceNewRun(selectedWorkspace.name)
    : APP_PATHS.home;
  const newReportPath = activeSystemId
    ? systemReportCreationPathForSystem(
        selectedWorkspace
          ? workspaceUrlSegment(selectedWorkspace.name)
          : undefined,
        activeSystemId,
      )
    : selectedWorkspaceId
      ? APP_PATHS.workspaceNewReport(
          workspaces.find(({ id }) => id === selectedWorkspaceId)?.name ?? "",
        )
      : APP_PATHS.home;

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
            void router.push(`/${workspaceUrlSegment(workspace.name)}`);
          }}
        />
      </div>
      <div className="navbar-actions">
        <Button
          component={Link}
          disabled={!selectedWorkspace}
          href={
            selectedWorkspace
              ? APP_PATHS.workspaceRuns(
                  workspaceUrlSegment(selectedWorkspace.name),
                )
              : APP_PATHS.home
          }
          size="compact-sm"
          variant="subtle"
        >
          {t("ui.runs.title")}
        </Button>
        <CreateMenu
          decideWorkspaceImport={decideWorkspaceImport}
          exportWorkspace={exportWorkspace}
          planWorkspaceImport={planWorkspaceImport}
          targetWorkspaceName={
            selectedWorkspace?.name ?? t("app.layout.workspace")
          }
          newFlowPath={
            activeSystemId && selectedWorkspaceId
              ? APP_PATHS.newWorkspaceFlow(
                  workspaceUrlSegment(selectedWorkspace?.name ?? ""),
                  activeSystemId,
                )
              : undefined
          }
          newRunPath={newRunPath}
          newReportPath={newReportPath}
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
