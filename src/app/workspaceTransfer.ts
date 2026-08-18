import { useCallback } from "react";
import type { Flow } from "../api";
import type { SystemCreateDraft } from "../components/SettingsPage/SystemCreateModal";
import type { EnvironmentPromptDraft } from "../components/RunSetupPage/runEnvironment";
import {
  createWorkspaceTransferFile,
  resolveWorkspaceSystemTransfer,
} from "../workspaceTransfer";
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
      const environments: EnvironmentPromptDraft[] = [];
      const flowsToCreate: Omit<Flow, "id" | "created_at">[] = [];

      for (const [systemIndex, transfer] of snapshot.systems.entries()) {
        const result = await createSystem({ systemName: transfer.system.name });
        const resolved = resolveWorkspaceSystemTransfer(
          transfer,
          result.systemId,
          systemIndex,
        );
        environments.push(...resolved.environments);
        flowsToCreate.push(...resolved.flows);
      }

      await writeEnvironmentPromptsMutation.mutateAsync(environments);
      await Promise.all(
        flowsToCreate.map((flow) => createFlowMutation.mutateAsync(flow)),
      );
    },
    [createFlowMutation, createSystem, writeEnvironmentPromptsMutation],
  );

  return { exportWorkspace, importWorkspace };
}
