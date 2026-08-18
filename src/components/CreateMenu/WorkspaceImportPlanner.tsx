import { Menu } from "@mantine/core";
import { Upload } from "lucide-react";
import { useRef, useState } from "react";
import { useTranslation } from "../../i18n";
import type {
  WorkspaceImportPlan,
  WorkspaceTransfer,
} from "../../workspaceImportPlan";
import {
  messageFor,
  planWorkspaceImportFile,
} from "./workspaceTransferActions";

export interface PendingImport {
  plan: WorkspaceImportPlan;
  snapshot: WorkspaceTransfer;
}

export function WorkspaceImportPlanner({
  exportWorkspace,
  onError,
  onPlanReady,
}: {
  exportWorkspace: () => unknown;
  onError: (message: string | null) => void;
  onPlanReady: (pendingImport: PendingImport) => void;
}) {
  const { t } = useTranslation();
  const fileInputReference = useRef<HTMLInputElement>(null);
  const [isPlanning, setIsPlanning] = useState(false);

  const planFile = async (file: File | undefined) => {
    if (!file) return;
    onError(null);
    setIsPlanning(true);
    try {
      onPlanReady(await planWorkspaceImportFile({ file, exportWorkspace }));
    } catch (error) {
      onError(messageFor(error));
    } finally {
      setIsPlanning(false);
      if (fileInputReference.current) fileInputReference.current.value = "";
    }
  };

  return (
    <>
      <Menu.Item
        closeMenuOnClick={false}
        disabled={isPlanning}
        leftSection={<Upload aria-hidden="true" size={16} />}
        onClick={() => fileInputReference.current?.click()}
      >
        {isPlanning
          ? t("ui.workspaceImport.planning")
          : t("ui.workspaceImport.plan")}
      </Menu.Item>
      <input
        ref={fileInputReference}
        accept="application/json, .json"
        hidden
        type="file"
        onChange={(event) => void planFile(event.target.files?.[0])}
      />
    </>
  );
}
