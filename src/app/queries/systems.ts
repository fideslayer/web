import { literal } from "../../type-assertions";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api";
import {
  environmentSettingsToDrafts,
  normalizeEnvironmentPrompts,
} from "../../components/RunSetupPage/environmentPreferences";
import { environmentMap } from "../../components/RunSetupPage/runEnvironment";
import type { EnvironmentPromptDraft } from "../../components/RunSetupPage/runEnvironment";
import * as workspaceData from "./workspaceData";

const queryKeys = { environments: literal(["environment-settings"]) };

export function useEnvironmentPromptsQuery() {
  return useQuery({
    queryKey: queryKeys.environments,
    queryFn: async () =>
      environmentSettingsToDrafts(await api.getEnvironmentSettings()),
  });
}

export function useSystemsQuery() {
  const systemsQuery = workspaceData.useSystemsQuery();
  const environmentsQuery = useEnvironmentPromptsQuery();
  return {
    ...systemsQuery,
    environments: environmentsQuery.data ?? [],
    environmentsQuery,
    systems: systemsQuery.data ?? [],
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
