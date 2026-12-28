import { Alert, Button, Stack, Text } from "@mantine/core";
import { Upload } from "lucide-react";
import { useRef, useState } from "react";
import { useWorkspaceTransfer } from "../../../app/workspace-transfer/workspaceTransfer";
import { useWorkspaceContext } from "../../../auth/workspace-context";
import { useTranslation } from "../../../i18n";
import type { WorkspaceImportPlan } from "../../../workspace-import/workspaceImportPlan";
import {
  messageFor,
  planWorkspaceImportFile,
} from "../../CreateMenu/workspaceTransferActions";
import { WorkspaceImportModal } from "./WorkspaceImportModal";

export function WorkspaceTransferSection() {
  const { t } = useTranslation();
  const fileInputReference = useRef<HTMLInputElement>(null);
  const { selectedWorkspaceId, workspaces } = useWorkspaceContext();
  const { decideWorkspaceImport, planWorkspaceImport } = useWorkspaceTransfer({
    workspaceId: selectedWorkspaceId,
  });
  const [error, setError] = useState<string | null>(null);
  const [isPlanning, setIsPlanning] = useState(false);
  const [plan, setPlan] = useState<WorkspaceImportPlan | null>(null);
  const workspaceName =
    workspaces.find(({ id }) => id === selectedWorkspaceId)?.name ??
    t("app.layout.workspace");

  const planFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setIsPlanning(true);
    try {
      setPlan(await planWorkspaceImportFile({ file, planWorkspaceImport }));
    } catch (error_) {
      setError(messageFor(error_));
    } finally {
      setIsPlanning(false);
      if (fileInputReference.current) fileInputReference.current.value = "";
    }
  };

  return (
    <div className="settings-card">
      <Stack gap="sm">
        <div>
          <h3>{t("ui.workspaceImport.title")}</h3>
          <Text c="var(--mantine-color-text)" size="sm">
            {t("ui.workspaceImport.description", { workspace: workspaceName })}
          </Text>
        </div>
        <Text c="var(--mantine-color-text)" size="sm">
          {t("ui.workspaceImport.safeNotice")}
        </Text>
        {error ? <Alert color="red">{error}</Alert> : null}
        <Button
          disabled={!selectedWorkspaceId}
          leftSection={<Upload aria-hidden="true" size={16} />}
          loading={isPlanning}
          onClick={() => fileInputReference.current?.click()}
        >
          {isPlanning
            ? t("ui.workspaceImport.planning")
            : t("ui.workspaceImport.plan")}
        </Button>
        <input
          ref={fileInputReference}
          accept="application/json, .json"
          hidden
          type="file"
          onChange={(event) => void planFile(event.target.files?.[0])}
        />
      </Stack>
      {plan ? (
        <WorkspaceImportModal
          decideWorkspaceImport={decideWorkspaceImport}
          plan={plan}
          targetWorkspaceName={workspaceName}
          onResolved={() => {
            setPlan(null);
          }}
        />
      ) : null}
    </div>
  );
}
