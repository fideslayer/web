import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api";
import {
  environmentSettingsToDrafts,
  normalizeEnvironmentPrompts,
} from "../../components/RunSetupPage/environmentPreferences";
import { environmentMap } from "../../components/RunSetupPage/runEnvironment";
import type { EnvironmentPromptDraft } from "../../components/RunSetupPage/runEnvironment";
import { useSystemsQuery as usePersistedSystemsQuery } from "./workspaceData";

const queryKeys = { environments: ["environment-settings"] as const };

export function useEnvironmentPromptsQuery() {
  return useQuery({
    queryKey: queryKeys.environments,
    queryFn: async () =>
      environmentSettingsToDrafts(await api.getEnvironmentSettings()),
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
  return useMutation({
    mutationFn: async (environments: EnvironmentPromptDraft[]) => {
      const normalized = normalizeEnvironmentPrompts(environments);
      return environmentSettingsToDrafts(
        await api.updateEnvironmentSettings({
          environments: environmentMap({
            environments: normalized,
            selectedEnvironment: normalized[0]?.id ?? "",
          }),
        }),
      );
    },
    onSuccess: (environments) =>
      queryClient.setQueryData(queryKeys.environments, environments),
  });
}
