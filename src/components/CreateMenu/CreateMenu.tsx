import { Button, Menu } from "@mantine/core";
import {
  Box,
  Download,
  FileText,
  GitBranch,
  Play,
  Plus,
  Upload,
} from "lucide-react";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "../../i18n";
import {
  downloadWorkspaceTransferFile,
  parseWorkspaceTransferFile,
} from "../../workspaceTransfer";

type CreateMenuIconName = "system" | "flow" | "report" | "run";
export interface CreateMenuProperties {
  defaultOpened?: boolean;
  newFlowPath?: string;
  newRunPath: string;
  newReportPath: string;
  newSystemPath: string;
  exportWorkspace: () => Promise<unknown> | unknown;
  importWorkspace: (snapshot: unknown) => Promise<void>;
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
}: CreateMenuProperties) {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [transferError, setTransferError] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false); // screenshot-policy: nonvisual-query-rewire

  async function handleImport(file: File | undefined) {
    if (!file) return;
    setTransferError(null); setIsImporting(true);
    try {
      const snapshot = parseWorkspaceTransferFile(
        JSON.parse(await file.text()),
      );
      await importWorkspace(snapshot);
    } catch (error) { setTransferError(error instanceof Error ? error.message : String(error)); } finally {
      setIsImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleExport() {
    setTransferError(null); try { downloadWorkspaceTransferFile(await exportWorkspace()); } catch (error) { setTransferError(error instanceof Error ? error.message : String(error)); }
  }

  return (
    <Menu
      defaultOpened={defaultOpened}
      onChange={(opened) => {
        if (opened) setTransferError(null);
      }}
      position="bottom-end"
      shadow="md"
      width={220}
    >
      <Menu.Target>
        <Button aria-label={t("app.layout.create")} p={8} radius="xl" size="sm">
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
          onClick={() => void handleExport()}
        >
          {t("app.layout.exportWorkspace")}
        </Menu.Item>
        <Menu.Item
          disabled={isImporting}
          leftSection={<Upload aria-hidden="true" size={16} />}
          onClick={() => fileInputRef.current?.click()}
        >
          {isImporting
            ? t("app.layout.importingWorkspace")
            : t("app.layout.importWorkspace")}
        </Menu.Item>
        {transferError ? (
          <Menu.Item color="red" closeMenuOnClick={false}>
            {transferError}
          </Menu.Item>
        ) : null}
        <input
          ref={fileInputRef}
          accept="application/json,.json"
          hidden
          type="file"
          onChange={(event) => {
            void handleImport(event.target.files?.[0]);
          }}
        />
      </Menu.Dropdown>
    </Menu>
  );
}
