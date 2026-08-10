import { useCallback } from "react";
import { writeEnvironmentPrompts } from "../components/RunSetupPage/environmentPreferences";
import type { EnvironmentPromptDraft } from "../components/RunSetupPage/runEnvironment";
import type { SystemCreateDraft } from "../components/SettingsPage/SystemCreateModal";
import type { SystemRecord } from "../systems";
import { createWorkspaceTransferFile } from "../workspaceTransfer";
import type { WorkspaceTransferFile } from "../workspaceTransfer";
import { useCreateFlowMutation, useFlowsQuery } from "./queries/flowsAndRuns";

interface WorkspaceTransferProperties {
  createSystem: (draft: SystemCreateDraft) => Promise<string>;
  onImportedEnvironments: (environments: EnvironmentPromptDraft[]) => void;
  systemEnvironments: EnvironmentPromptDraft[];
  systemRecords: SystemRecord[];
}

export function useWorkspaceTransfer({
  createSystem,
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
      await Promise.all(
        snapshot.systems.map(async (system) => {
          await createSystem({ systemName: system.name });
        }),
      );
      const environments = await writeEnvironmentPrompts(snapshot.environments);
      await Promise.all(
        snapshot.flows.map(async (flow) => {
          const { created_at: _createdAt, id: _id, ...flowInput } = flow;
          await createFlowMutation.mutateAsync(flowInput);
        }),
      );
      onImportedEnvironments(environments);
    },
    [createFlowMutation, createSystem, onImportedEnvironments],
  );

  return { exportWorkspace, importWorkspace };
}
