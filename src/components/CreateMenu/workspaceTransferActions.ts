import type { Dispatch, SetStateAction } from "react";
import { downloadWorkspaceTransferFile } from "../../workspace-transfer-files/workspaceTransfer";
import {
  presentWorkspaceImportPlan,
  type RegistryWorkspaceImportPlan,
  type WorkspaceImportPlan,
} from "../../workspace-import/workspaceImportPlan";

export const messageFor = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

export async function planWorkspaceImportFile({
  file,
  planWorkspaceImport,
}: {
  file: File;
  planWorkspaceImport: (
    document: unknown,
  ) => Promise<RegistryWorkspaceImportPlan>;
}): Promise<WorkspaceImportPlan> {
  const document: unknown = JSON.parse(await file.text());
  return presentWorkspaceImportPlan(await planWorkspaceImport(document));
}

export async function exportWorkspaceFile({
  exportWorkspace,
  setTransferError,
}: {
  exportWorkspace: () => unknown;
  setTransferError: Dispatch<SetStateAction<string | null>>;
}): Promise<void> {
  setTransferError(null);
  try {
    await downloadWorkspaceTransferFile(await exportWorkspace());
  } catch (error) {
    setTransferError(messageFor(error));
  }
}
