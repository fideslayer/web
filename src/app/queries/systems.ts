import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api";
import { useWorkspaceContext } from "../../auth/workspace-context";
import {
  environmentSettingsToDrafts,
  normalizeEnvironmentPrompts,
} from "../../components/RunSetupPage/environment-preferences/environmentPreferences";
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
  // Stable while loading: callers list it as an effect dependency.
  const systems = useMemo(() => systemsQuery.data ?? [], [systemsQuery.data]);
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
      const saved = await api.updateEnvironmentSettings(selectedWorkspaceId, {
        environments: normalized.map((environment) => ({
          key: environment.name,
          prompt: environment.prompt,
          system_id: environment.systemId ?? null,
        })),
      });
      return {
        environments: environmentSettingsToDrafts(saved),
        notices: saved.notices ?? [],
      };
    },
    onSuccess: ({ environments }) =>
      queryClient.setQueryData(
        queryKeys.environments(selectedWorkspaceId),
        environments,
      ),
  });
}
