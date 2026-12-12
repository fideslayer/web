import { Button, Menu } from "@mantine/core"; // screenshot-policy: nonvisual-query-rewire — forward Registry results; PlanImportView owns the reviewed success UI.
import { Box, Download, FileText, GitBranch, Play, Plus } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { useTranslation } from "../../i18n";
import type {
  RegistryWorkspaceImportPlan,
  WorkspaceImportPlan,
} from "../../workspaceImportPlan";
import { PlanImportViewOnDemand as PlanImportView } from "../PlanImportView/PlanImportViewOnDemand";
import { exportWorkspaceFile } from "./workspaceTransferActions";
import { WorkspaceImportPlanner } from "./WorkspaceImportPlanner";

type CreateMenuIconName = "system" | "flow" | "report" | "run";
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

function CreateMenuIcon({ name }: { name: CreateMenuIconName }) {
  let Icon = Play;
  if (name === "system") Icon = Box;
  if (name === "flow") Icon = GitBranch;
  if (name === "report") Icon = FileText;

  return <Icon aria-hidden="true" size={16} />;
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
        position="bottom-end"
        shadow="md"
        width={220}
      >
        <Menu.Target>
          <Button
            aria-label={t("app.layout.create")}
            p={8}
            radius="xl"
            size="sm"
          >
            <Plus aria-hidden="true" size={16} />
          </Button>
        </Menu.Target>
        <Menu.Dropdown aria-label={t("app.layout.createMenuAria")}>
          <Menu.Item
            component={Link}
            leftSection={<CreateMenuIcon name="system" />}
            href={newSystemPath}
          >
            {t("app.layout.createSystem")}
          </Menu.Item>
          <Menu.Item
            component={Link}
            disabled={!newFlowPath}
            leftSection={<CreateMenuIcon name="flow" />}
            href={newFlowPath ?? "#"}
          >
            {t("app.layout.createFlow")}
          </Menu.Item>
          <Menu.Item
            component={Link}
            leftSection={<CreateMenuIcon name="report" />}
            href={newReportPath}
          >
            {t("app.layout.createReport")}
          </Menu.Item>
          <Menu.Item
            component={Link}
            leftSection={<CreateMenuIcon name="run" />}
            href={newRunPath}
          >
            {t("app.layout.createRun")}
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
