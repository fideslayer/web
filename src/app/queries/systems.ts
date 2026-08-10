import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  loadEnvironmentPrompts,
  writeEnvironmentPrompts,
} from "../../components/RunSetupPage/environmentPreferences";
import type { EnvironmentPromptDraft } from "../../components/RunSetupPage/runEnvironment";
import { useSystemsQuery as usePersistedSystemsQuery } from "./workspaceData";

const queryKeys = {
  environments: ["environment-settings"] as const,
};

export function useSystemsQuery() {
  const systemsQuery = usePersistedSystemsQuery();
  const environmentsQuery = useQuery({
    queryKey: queryKeys.environments,
    queryFn: loadEnvironmentPrompts,
  });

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
    mutationFn: (environments: EnvironmentPromptDraft[]) =>
      writeEnvironmentPrompts(environments),
    onSuccess: (environments) =>
      queryClient.setQueryData(queryKeys.environments, environments),
  });
}
