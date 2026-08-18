import type { Dispatch, RefObject, SetStateAction } from "react";
import {
  downloadWorkspaceTransferFile,
  parseWorkspaceTransferFile,
} from "../../workspaceTransfer";

const messageFor = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

export async function importWorkspaceFile({
  file,
  fileInputRef,
  importWorkspace,
  setIsImporting,
  setTransferError,
}: {
  file: File | undefined;
  fileInputRef: RefObject<HTMLInputElement>;
  importWorkspace: (snapshot: unknown) => Promise<void>;
  setIsImporting: Dispatch<SetStateAction<boolean>>;
  setTransferError: Dispatch<SetStateAction<string | null>>;
}) {
  if (!file) return;
  setTransferError(null);
  setIsImporting(true);
  try {
    await importWorkspace(
      parseWorkspaceTransferFile(JSON.parse(await file.text())),
    );
  } catch (error) {
    setTransferError(messageFor(error));
  } finally {
    setIsImporting(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }
}

export async function exportWorkspaceFile({
  exportWorkspace,
  setTransferError,
}: {
  exportWorkspace: () => Promise<unknown> | unknown;
  setTransferError: Dispatch<SetStateAction<string | null>>;
}) {
  setTransferError(null);
  try {
    await downloadWorkspaceTransferFile(await exportWorkspace());
  } catch (error) {
    setTransferError(messageFor(error));
  }
}
