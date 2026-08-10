import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  loadEnvironmentPrompts,
  writeEnvironmentPrompts,
} from "../../components/RunSetupPage/environmentPreferences";
import type { EnvironmentPromptDraft } from "../../components/RunSetupPage/runEnvironment";
import { readUserSystems } from "../../components/SettingsPage/systemPreferences";

const queryKeys = {
  environments: ["environment-settings"] as const,
};

export function useSystemsQuery() {
  const query = useQuery({
    queryKey: queryKeys.environments,
    queryFn: loadEnvironmentPrompts,
  });

  return {
    ...query,
    environments: query.data ?? [],
    systems: readUserSystems(query.data ?? []),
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
