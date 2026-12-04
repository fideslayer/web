export interface EnvironmentPromptDraft {
  id: string;
  /** Owning System. Absent for an entry in the shared default list. */
  systemId?: string;
  name: string;
  prompt: string;
}

export interface EnvironmentPromptState {
  selectedEnvironment: string;
  environments: EnvironmentPromptDraft[];
}

/** A System uses its own list when it has one, else the shared list. */
export function environmentsForSystem(
  environments: EnvironmentPromptDraft[],
  systemId?: string | null,
): EnvironmentPromptDraft[] {
  const own = systemId
    ? environments.filter((environment) => environment.systemId === systemId)
    : [];
  return own.length > 0
    ? own
    : environments.filter((environment) => !environment.systemId);
}

/** The Run's System picks its own list, else the shared list; the selected key wins when it resolves. */
// screenshot-policy: nonvisual-query-rewire (request normalization only)
export function selectedEnvironmentReference(
  state: EnvironmentPromptState,
  systemId?: string | null,
) {
  const system_id = systemId?.trim();
  if (!system_id) return null;
  const choices = environmentsForSystem(state.environments, system_id);
  const chosen =
    choices.find(
      (environment) => environment.id === state.selectedEnvironment,
    ) ?? choices[0];
  const key = chosen?.name.trim();
  return key ? { key, system_id } : null;
}

export function updateEnvironment(
  state: EnvironmentPromptState,
  id: string,
  patch: Partial<EnvironmentPromptDraft>,
) {
  return state.environments.map((environment) =>
    environment.id === id ? { ...environment, ...patch } : environment,
  );
}

export function removeEnvironment<T extends EnvironmentPromptState>(
  state: T,
  id: string,
): T {
  const environments = state.environments.filter(
    (environment) => environment.id !== id,
  );
  return {
    ...state,
    environments,
    selectedEnvironment: environments[0]?.id ?? "",
  };
}

export function selectedEnvironmentKey(state: EnvironmentPromptState): string {
  return selectedEnvironment(state)?.name.trim() || state.selectedEnvironment;
}

export function selectedEnvironment(
  state: EnvironmentPromptState,
): EnvironmentPromptDraft | undefined {
  return (
    state.environments.find(
      (environment) => environment.id === state.selectedEnvironment,
    ) ?? state.environments[0]
  );
}

export function environmentPreview(state: EnvironmentPromptState) {
  const environment = selectedEnvironment(state);
  if (!environment) return "Missing environment prompt";
  return environment.name.trim() || "Unnamed environment";
}
