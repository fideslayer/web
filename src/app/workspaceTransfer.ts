import { useCallback } from "react";
import type { Flow } from "../api";
import type { SystemCreateDraft } from "../components/SettingsPage/SystemCreateModal";
import type { EnvironmentPromptDraft } from "../components/RunSetupPage/runEnvironment";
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
      const environments: EnvironmentPromptDraft[] = [];
      const flowsToCreate: Omit<Flow, "id" | "created_at">[] = [];

      for (const {
        system,
        environments: systemEnvironments,
        flows: systemFlows,
      } of snapshot.systems) {
        const result = await createSystem({ systemName: system.name });
        environments.push(
          ...systemEnvironments.map((environment) => ({
            ...environment,
            reference: {
              ...environment.reference,
              system_id: result.systemId,
            },
          })),
        );
        flowsToCreate.push(
          ...systemFlows.map(
            ({ created_at: _createdAt, id: _id, ...flow }) => ({
              ...flow,
              system_id: result.systemId,
            }),
          ),
        );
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
