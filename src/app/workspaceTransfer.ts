import { useCallback } from "react";
import { useCreateFlowMutation, useFlowsQuery } from "./queries/flowsAndRuns";
import { writeEnvironmentPrompts } from "../components/RunSetupPage/environmentPreferences";
import type { EnvironmentPromptDraft } from "../components/RunSetupPage/runEnvironment";
import type { UserSystemRecord } from "../components/SettingsPage/systemPreferences";
import { writeUserSystems } from "../components/SettingsPage/systemPreferences";
import { createWorkspaceTransferFile } from "../workspaceTransfer";
import type { WorkspaceTransferFile } from "../workspaceTransfer";

interface WorkspaceTransferProperties {
  onImportedEnvironments: (environments: EnvironmentPromptDraft[]) => void;
  systemEnvironments: EnvironmentPromptDraft[];
  systemRecords: UserSystemRecord[];
}

export function useWorkspaceTransfer({
  onImportedEnvironments,
  systemEnvironments,
  systemRecords,
}: WorkspaceTransferProperties) {
  const flowsQuery = useFlowsQuery();
  const createFlowMutation = useCreateFlowMutation();
  const flows = flowsQuery.data ?? [];

  const exportWorkspace = useCallback(
    () =>
      createWorkspaceTransferFile({
        environments: systemEnvironments,
        flows,
        systems: systemRecords,
      }),
    [flows, systemEnvironments, systemRecords],
  );

  const importWorkspace = useCallback(
    async (snapshot: WorkspaceTransferFile) => {
      const environments = await writeEnvironmentPrompts(snapshot.environments);
      writeUserSystems(snapshot.systems);
      await Promise.all(
        snapshot.flows.map(async (flow) => {
          const { created_at: _createdAt, id: _id, ...flowInput } = flow;
          await createFlowMutation.mutateAsync(flowInput);
        }),
      );
      onImportedEnvironments(environments);
    },
    [createFlowMutation, onImportedEnvironments],
  );

  return { exportWorkspace, importWorkspace };
}
