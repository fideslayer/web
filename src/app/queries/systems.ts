import { useQuery } from "@tanstack/react-query";
import { loadEnvironmentPrompts } from "../../components/RunSetupPage/environmentPreferences";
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
