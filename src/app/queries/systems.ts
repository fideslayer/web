import { useQuery } from "@tanstack/react-query";
import { loadEnvironmentPrompts } from "../../components/RunSetupPage/environmentPreferences";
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
