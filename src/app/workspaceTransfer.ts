import { useCallback } from "react";
import { useCreateFlowMutation, useFlowsQuery } from "./queries/flowsAndRuns";
import {
  useSystemsQuery,
  useWriteEnvironmentPromptsMutation,
} from "./queries/systems";
import { writeUserSystems } from "../components/SettingsPage/systemPreferences";
import { createWorkspaceTransferFile } from "../workspaceTransfer";
import type { WorkspaceTransferFile } from "../workspaceTransfer";

export function useWorkspaceTransfer() {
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
      await writeEnvironmentPromptsMutation.mutateAsync(snapshot.environments);
      writeUserSystems(snapshot.systems);
      await Promise.all(
        snapshot.flows.map(async (flow) => {
          const { created_at: _createdAt, id: _id, ...flowInput } = flow;
          await createFlowMutation.mutateAsync(flowInput);
        }),
      );
    },
    [createFlowMutation, writeEnvironmentPromptsMutation],
  );

  return { exportWorkspace, importWorkspace };
}
