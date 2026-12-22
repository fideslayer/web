import { Button, Menu } from "@mantine/core"; // screenshot-policy: nonvisual-query-rewire — forward Registry results; PlanImportView owns the reviewed success UI.
import { Box, Download, FileText, GitBranch, Play, Plus } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { useTranslation } from "../../i18n";
import type {
  RegistryWorkspaceImportPlan,
  WorkspaceImportPlan,
} from "../../workspace-import/workspaceImportPlan";
import { PlanImportViewOnDemand as PlanImportView } from "../PlanImportView/PlanImportViewOnDemand";
import { menuPanelClassNames } from "../MenuPanel/menuPanelClassNames";
import { exportWorkspaceFile } from "./workspaceTransferActions";
import { WorkspaceImportPlanner } from "./WorkspaceImportPlanner";

type PlanImport = (document: unknown) => Promise<RegistryWorkspaceImportPlan>;
export interface CreateMenuProperties {
  defaultOpened?: boolean;
  newFlowPath?: string;
  newRunPath: string;
  newReportPath: string;
  newSystemPath: string;
  decideWorkspaceImport: (
    planId: string,
    decision: "approve" | "deny",
  ) => Promise<unknown>;
  exportWorkspace: () => unknown;
  planWorkspaceImport: PlanImport;
  targetWorkspaceName: string;
}

export function CreateMenu({
  defaultOpened = false,
  newFlowPath,
  newRunPath,
  newReportPath,
  newSystemPath,
  decideWorkspaceImport,
  exportWorkspace,
  planWorkspaceImport,
  targetWorkspaceName,
}: CreateMenuProperties) {
  const { t } = useTranslation();
  const [menuOpened, setMenuOpened] = useState(defaultOpened);
  const [pendingImport, setPendingImport] =
    useState<WorkspaceImportPlan | null>(null);
  const [transferError, setTransferError] = useState<string | null>(null);

  return (
    <>
      <Menu
        opened={menuOpened}
        onChange={(opened) => {
          setMenuOpened(opened);
          if (opened) setTransferError(null);
        }}
        classNames={menuPanelClassNames}
        offset={10}
        position="bottom-end"
      >
        <Menu.Target>
          <Button
            leftSection={<Plus aria-hidden="true" size={16} />}
            radius="xl"
            size="compact-sm"
          >
            {t("app.layout.create")}
          </Button>
        </Menu.Target>
        <Menu.Dropdown aria-label={t("app.layout.createMenuAria")}>
          <Menu.Label>
            {t("app.layout.createIn", { name: targetWorkspaceName })}
          </Menu.Label>
          <Menu.Item
            component={Link}
            leftSection={<Box aria-hidden="true" size={16} />}
            href={newSystemPath}
          >
            {t("wf.setup.system")}
          </Menu.Item>
          <Menu.Item
            component={Link}
            disabled={!newFlowPath}
            leftSection={<GitBranch aria-hidden="true" size={16} />}
            href={newFlowPath ?? "#"}
          >
            {t("ui.system.filterFlow")}
          </Menu.Item>
          <Menu.Item
            component={Link}
            leftSection={<FileText aria-hidden="true" size={16} />}
            href={newReportPath}
          >
            {t("wf.setup.report")}
          </Menu.Item>
          <Menu.Item
            component={Link}
            leftSection={<Play aria-hidden="true" size={16} />}
            href={newRunPath}
          >
            {t("agent.productResults.run")}
          </Menu.Item>
          <Menu.Divider />
          <Menu.Label>{`${t("app.layout.workspaceTransfer")} · Registry`}</Menu.Label>
          <Menu.Item
            leftSection={<Download aria-hidden="true" size={16} />}
            onClick={() =>
              void exportWorkspaceFile({ exportWorkspace, setTransferError })
            }
          >
            {t("app.layout.exportWorkspace")}
          </Menu.Item>
          <WorkspaceImportPlanner
            onError={setTransferError}
            planWorkspaceImport={planWorkspaceImport}
            onPlanReady={(plan) => {
              setPendingImport(plan);
              setMenuOpened(false);
            }}
          />
          {transferError ? (
            <Menu.Item closeMenuOnClick={false} color="red">
              {transferError}
            </Menu.Item>
          ) : null}
        </Menu.Dropdown>
      </Menu>
      {pendingImport ? (
        <PlanImportView
          opened
          plan={pendingImport}
          targetWorkspaceName={targetWorkspaceName}
          onApprove={async () => {
            return decideWorkspaceImport(pendingImport.planId, "approve");
          }}
          onDeny={async () => {
            await decideWorkspaceImport(pendingImport.planId, "deny");
          }}
          onResolved={() => setPendingImport(null)}
        />
      ) : null}
    </>
  );
}
