import { useCallback } from "react";
import { api } from "../api";
import type { Flow } from "../api";
import { writeEnvironmentPrompts } from "../components/RunSetupPage/environmentPreferences";
import type { EnvironmentPromptDraft } from "../components/RunSetupPage/runEnvironment";
import { writeUserSystems } from "../components/SettingsPage/systemPreferences";
import type { UserSystemRecord } from "../components/SettingsPage/systemPreferences";
import { createWorkspaceTransferFile } from "../workspaceTransfer";
import type { WorkspaceTransferFile } from "../workspaceTransfer";

interface WorkspaceTransferProperties {
  flows: Flow[];
  refresh: () => Promise<void>;
  systemEnvironments: EnvironmentPromptDraft[];
  systemRecords: UserSystemRecord[];
}

export function useWorkspaceTransfer({ flows, refresh, systemEnvironments, systemRecords }: WorkspaceTransferProperties) {
  const exportWorkspace = useCallback(() => createWorkspaceTransferFile({
    environments: systemEnvironments,
    flows,
    systems: systemRecords,
  }), [flows, systemEnvironments, systemRecords]);

  const importWorkspace = useCallback(async (snapshot: WorkspaceTransferFile) => {
    await writeEnvironmentPrompts(snapshot.environments);
    writeUserSystems(snapshot.systems);
    await Promise.all(snapshot.flows.map(async (flow) => {
      const { created_at: _createdAt, id: _id, ...flowInput } = flow;
      await api.createFlow(flowInput);
    }));
    await refresh();
  }, [refresh]);

  return { exportWorkspace, importWorkspace };
}
