import { useCallback } from "react";
import type { SystemCreateDraft } from "../components/SettingsPage/SystemCreateModal";
import { createWorkspaceTransferFile } from "../workspaceTransfer";
import type { WorkspaceTransferFile } from "../workspaceTransfer";
import { useCreateFlowMutation, useFlowsQuery } from "./queries/flowsAndRuns";
import {
  useSystemsQuery,
  useWriteEnvironmentPromptsMutation,
} from "./queries/systems";

interface WorkspaceTransferProperties {
  createSystem: (draft: SystemCreateDraft) => Promise<{ systemId: string }>;
}

export function useWorkspaceTransfer({
  createSystem,
}: WorkspaceTransferProperties) {
  const flowsQuery = useFlowsQuery();
  const systemsQuery = useSystemsQuery();
  const createFlowMutation = useCreateFlowMutation();
  const writeEnvironmentPromptsMutation = useWriteEnvironmentPromptsMutation();
  const flows = flowsQuery.data ?? [];

  const exportWorkspace = useCallback(
    () =>
      createWorkspaceTransferFile({
        environments: systemsQuery.environments,
        flows,
        systems: systemsQuery.systems,
      }),
    [flows, systemsQuery.environments, systemsQuery.systems],
  );

  const importWorkspace = useCallback(
    async (snapshot: WorkspaceTransferFile) => {
      await Promise.all(
        snapshot.systems.map((system) =>
          createSystem({ systemName: system.name }).then(
            (result) => result.systemId,
          ),
        ),
      );
      await writeEnvironmentPromptsMutation.mutateAsync(snapshot.environments);
      await Promise.all(
        snapshot.flows.map(async (flow) => {
          const { created_at: _createdAt, id: _id, ...flowInput } = flow;
          await createFlowMutation.mutateAsync(flowInput);
        }),
      );
    },
    [createFlowMutation, createSystem, writeEnvironmentPromptsMutation],
  );

  return { exportWorkspace, importWorkspace };
}
