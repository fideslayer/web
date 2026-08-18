import { Button, Menu } from "@mantine/core";
import { Box, Download, FileText, GitBranch, Play, Plus } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "../../i18n";
import { PlanImportView } from "../PlanImportView/PlanImportView";
import { exportWorkspaceFile } from "./workspaceTransferActions";
import {
  WorkspaceImportPlanner,
  type PendingImport,
} from "./WorkspaceImportPlanner";

type CreateMenuIconName = "system" | "flow" | "report" | "run";
export interface CreateMenuProperties {
  defaultOpened?: boolean;
  newFlowPath?: string;
  newRunPath: string;
  newReportPath: string;
  newSystemPath: string;
  exportWorkspace: () => unknown;
  importWorkspace: (snapshot: unknown) => Promise<void>;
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
  exportWorkspace,
  importWorkspace,
  targetWorkspaceName,
}: CreateMenuProperties) {
  const { t } = useTranslation();
  const [menuOpened, setMenuOpened] = useState(defaultOpened);
  const [pendingImport, setPendingImport] = useState<PendingImport | null>(
    null,
  );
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
            to={newSystemPath}
          >
            {t("app.layout.createSystem")}
          </Menu.Item>
          <Menu.Item
            component={Link}
            disabled={!newFlowPath}
            leftSection={<CreateMenuIcon name="flow" />}
            to={newFlowPath ?? "#"}
          >
            {t("app.layout.createFlow")}
          </Menu.Item>
          <Menu.Item
            component={Link}
            leftSection={<CreateMenuIcon name="report" />}
            to={newReportPath}
          >
            {t("app.layout.createReport")}
          </Menu.Item>
          <Menu.Item
            component={Link}
            leftSection={<CreateMenuIcon name="run" />}
            to={newRunPath}
          >
            {t("app.layout.createRun")}
          </Menu.Item>
          <Menu.Divider />
          <Menu.Label>{t("app.layout.workspaceTransfer")}</Menu.Label>
          <Menu.Item
            leftSection={<Download aria-hidden="true" size={16} />}
            onClick={() =>
              void exportWorkspaceFile({ exportWorkspace, setTransferError })
            }
          >
            {t("app.layout.exportWorkspace")}
          </Menu.Item>
          <WorkspaceImportPlanner
            exportWorkspace={exportWorkspace}
            onError={setTransferError}
            onPlanReady={(plannedImport) => {
              setPendingImport(plannedImport);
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
          plan={pendingImport.plan}
          targetWorkspaceName={targetWorkspaceName}
          onApply={async () => {
            await importWorkspace(pendingImport.snapshot);
          }}
          onClose={() => {
            setPendingImport(null);
          }}
        />
      ) : null}
    </>
  );
}
