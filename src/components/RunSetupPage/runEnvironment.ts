export interface EnvironmentPromptDraft {
  id: string;
  systemId?: string;
  systemName?: string;
  name: string;
  prompt: string;
}

export interface EnvironmentPromptState {
  selectedEnvironment: string;
  selectedSystemName?: string;
  environments: EnvironmentPromptDraft[];
}

export function systemName(
  environment?: EnvironmentPromptDraft | null,
): string {
  return environment?.systemName?.trim() || "Primary website";
}

export function systemNames(state: EnvironmentPromptState): string[] {
  return [...new Set(state.environments.map(systemName))];
}

export function selectedSystemName(state: EnvironmentPromptState): string {
  const selected = state.environments.find(
    (environment) => environment.id === state.selectedEnvironment,
  );
  return (
    state.selectedSystemName?.trim() ||
    systemName(selected) ||
    systemNames(state)[0] ||
    ""
  );
}

export function environmentsForSystem(
  state: EnvironmentPromptState,
  system?: string,
): EnvironmentPromptDraft[] {
  const selectedSystem = system ?? selectedSystemName(state);
  return state.environments.filter(
    (environment) => systemName(environment) === selectedSystem,
  );
}

export function selectedEnvironmentKey(state: EnvironmentPromptState): string {
  return selectedEnvironment(state)?.name.trim() || state.selectedEnvironment;
}

// screenshot-policy: nonvisual-query-rewire (request normalization only)
export function selectedEnvironmentReference(
  state: EnvironmentPromptState,
  fallbackSystemId?: string | null,
) {
  const environment = selectedEnvironment(state);
  const key = environment?.name.trim() || environment?.id;
  const system_id = environment?.systemId?.trim() || fallbackSystemId?.trim();
  return key && system_id ? { key, system_id } : null;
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
  const selected = environments[0];
  return {
    ...state,
    environments,
    selectedEnvironment: selected?.id ?? "",
    selectedSystemName: systemName(selected),
  };
}

export function selectedEnvironment(
  state: EnvironmentPromptState,
): EnvironmentPromptDraft | undefined {
  const exact = state.environments.find(
    (environment) => environment.id === state.selectedEnvironment,
  );
  if (exact) return exact;
  return environmentsForSystem(state)[0] ?? state.environments[0];
}

export function environmentMap(state: EnvironmentPromptState) {
  return Object.fromEntries(
    state.environments
      .map(
        (environment) =>
          [
            environment.name.trim(),
            {
              prompt: environment.prompt.trim(),
              system_id: environment.systemId?.trim() || undefined,
            },
          ] as const,
      )
      .filter(([name, environment]) => name && environment.prompt),
  );
}

export interface EnvironmentPreview {
  name: string | null;
  system: string;
}

export function environmentPreview(
  state: EnvironmentPromptState,
): EnvironmentPreview | null {
  const environment = selectedEnvironment(state);
  if (!environment) return null;
  return {
    name: environment.name.trim() || null,
    system: systemName(environment),
  };
}
