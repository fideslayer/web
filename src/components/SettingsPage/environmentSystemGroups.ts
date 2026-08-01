import type { EnvironmentPromptDraft } from "../DogfoodRunSetupPage/dogfoodEnvironment";

export function systemGroups(environments: EnvironmentPromptDraft[]) {
  const groups = new Map<string, { environment: EnvironmentPromptDraft; index: number }[]>();
  for (const [index, environment] of environments.entries()) {
    const systemName = environment.systemName?.trim() || "Primary website";
    groups.set(systemName, [...(groups.get(systemName) ?? []), { environment, index }]);
  }
  return [...groups.entries()].map(([systemName, groupEnvironments]) => ({ systemName, environments: groupEnvironments }));
}
