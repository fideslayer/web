import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api";
import { useWorkspaceContext } from "../../auth/workspace-context";
import {
  environmentSettingsToDrafts,
  normalizeEnvironmentPrompts,
} from "../../components/RunSetupPage/environmentPreferences";
import { environmentMap } from "../../components/RunSetupPage/runEnvironment";
import type { EnvironmentPromptDraft } from "../../components/RunSetupPage/runEnvironment";
import { useSystemsQuery as usePersistedSystemsQuery } from "./workspaceData";

const queryKeys = {
  environments: (workspaceId: string | null) =>
    ["environment-settings", workspaceId] as const,
};

// The shared list is per workspace: every read and write names the selected one.
export function useEnvironmentPromptsQuery() {
  const { selectedWorkspaceId } = useWorkspaceContext();
  return useQuery({
    queryKey: queryKeys.environments(selectedWorkspaceId),
    enabled: Boolean(selectedWorkspaceId),
    queryFn: async () => {
      if (!selectedWorkspaceId) throw new Error("No workspace is selected.");
      return environmentSettingsToDrafts(
        await api.getEnvironmentSettings(selectedWorkspaceId),
      );
    },
  });
}

export function useSystemsQuery() {
  const systemsQuery = usePersistedSystemsQuery();
  const environmentsQuery = useEnvironmentPromptsQuery();
  const systems = systemsQuery.data ?? [];
  // Keep the draft input stable: the settings editor synchronizes it in an effect.
  const environments = useMemo(() => {
    const namesById = new Map(
      (systemsQuery.data ?? []).map((system) => [system.id, system.name]),
    );
    return (environmentsQuery.data ?? []).map((environment) => ({
      ...environment,
      systemName: environment.systemId
        ? namesById.get(environment.systemId)
        : undefined,
    }));
  }, [systemsQuery.data, environmentsQuery.data]);
  return {
    ...systemsQuery,
    environments,
    environmentsQuery,
    systems,
  };
}

export function useWriteEnvironmentPromptsMutation() {
  const queryClient = useQueryClient();
  const { selectedWorkspaceId } = useWorkspaceContext();
  return useMutation({
    mutationFn: async (environments: EnvironmentPromptDraft[]) => {
      if (!selectedWorkspaceId) throw new Error("No workspace is selected.");
      const normalized = normalizeEnvironmentPrompts(environments);
      return environmentSettingsToDrafts(
        await api.updateEnvironmentSettings(selectedWorkspaceId, {
          environments: environmentMap({
            environments: normalized,
            selectedEnvironment: normalized[0]?.id ?? "",
          }),
        }),
      );
    },
    onSuccess: (environments) =>
      queryClient.setQueryData(
        queryKeys.environments(selectedWorkspaceId),
        environments,
      ),
  });
}
