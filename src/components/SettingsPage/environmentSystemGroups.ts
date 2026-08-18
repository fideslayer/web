import type { EnvironmentPromptDraft } from "../RunSetupPage/runEnvironment";

export function systemGroups(
  environments: EnvironmentPromptDraft[],
  namesById = new Map<string, string>(),
) {
  const groups = new Map<
    string,
    { environment: EnvironmentPromptDraft; index: number }[]
  >();
  for (const [index, environment] of environments.entries()) {
    const systemId = environment.reference.system_id?.trim() || "";
    groups.set(systemId, [
      ...(groups.get(systemId) ?? []),
      { environment, index },
    ]);
  }
  return [...groups.entries()].map(([systemId, groupEnvironments]) => ({
    systemId,
    systemName: namesById.get(systemId) ?? systemId,
    environments: groupEnvironments,
  }));
}
