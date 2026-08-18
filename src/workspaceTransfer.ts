export type WorkspaceTransferFile = unknown;

export function downloadWorkspaceTransferFile(snapshot: WorkspaceTransferFile) {
  const blob = new Blob([JSON.stringify(snapshot, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `fideslayer-workspace-${new Date().toISOString().slice(0, 10)}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function parseWorkspaceTransferFile(value: unknown): unknown {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("Choose a JSON workspace export.");
  }
  return value;
}
