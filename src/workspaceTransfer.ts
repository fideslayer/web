export type WorkspaceTransferFile = unknown;

const workspaceTransferFilename = () =>
  `fideslayer-workspace-${new Date().toISOString().slice(0, 10)}.json`;

export async function downloadWorkspaceTransferFile(
  snapshot: WorkspaceTransferFile,
) {
  const filename = workspaceTransferFilename();
  const blob = new Blob([JSON.stringify(snapshot, null, 2)], {
    type: "application/json",
  });
  const file = new File([blob], filename, { type: blob.type });
  const shareData = { files: [file], title: filename };
  const isTouchFirst =
    window.matchMedia?.("(pointer: coarse)").matches ?? false;

  if (isTouchFirst && navigator.canShare?.(shareData) && navigator.share) {
    await navigator.share(shareData);
    return;
  }

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = "none";
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
}

export function parseWorkspaceTransferFile(value: unknown): unknown {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("Choose a JSON workspace export.");
  }
  return value;
}
