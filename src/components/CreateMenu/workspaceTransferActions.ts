import type { Dispatch, SetStateAction } from "react";
import { downloadWorkspaceTransferFile } from "../../workspaceTransfer";
import {
  parseWorkspaceTransfer,
  planWorkspaceImport,
  type WorkspaceTransfer,
  type WorkspaceImportPlan,
} from "../../workspaceImportPlan";

export const messageFor = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

export async function planWorkspaceImportFile({
  file,
  exportWorkspace,
}: {
  file: File;
  exportWorkspace: () => unknown;
}): Promise<{ plan: WorkspaceImportPlan; snapshot: WorkspaceTransfer }> {
  const snapshot = parseWorkspaceTransfer(JSON.parse(await file.text()));
  const current = await exportWorkspace();
  return { plan: planWorkspaceImport(current, snapshot), snapshot };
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
