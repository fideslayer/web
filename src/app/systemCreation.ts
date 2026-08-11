import { registryClient } from "../generated/registry-client";
import type { SystemRecord } from "../systems";

export interface SystemCreateDraft {
  systemName: string;
}

export async function createPersistedSystem(
  draft: SystemCreateDraft,
  workspaceId: string,
): Promise<SystemRecord> {
  const { response } = await registryClient.POST("/api/v1/systems", {
    body: {
      name: draft.systemName.trim(),
      workspace_id: workspaceId,
    },
  });
  if (!response.ok) {
    throw new Error(
      `Registry returned HTTP ${String(response.status)} while creating the System.`,
    );
  }
  const system = (await response.json()) as SystemRecord;
  if (!system.id || !system.name) {
    throw new Error("Registry returned an invalid persisted System.");
  }
  return system;
}
