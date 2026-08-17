export interface EnvironmentPromptDraft {
  id: string;
  name: string;
  prompt: string;
}

export interface EnvironmentPromptState {
  selectedEnvironment: string;
  environments: EnvironmentPromptDraft[];
}

export function selectedEnvironmentKey(state: EnvironmentPromptState): string {
  return state.selectedEnvironment;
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

export function selectedEnvironment(
  state: EnvironmentPromptState,
): EnvironmentPromptDraft | undefined {
  return (
    state.environments.find(
      (environment) => environment.id === state.selectedEnvironment,
    ) ?? state.environments[0]
  );
}

export function environmentMap(state: EnvironmentPromptState) {
  return Object.fromEntries(
    state.environments
      .map(
        (environment) =>
          [
            environment.name.trim(),
            { prompt: environment.prompt.trim() },
          ] as const,
      )
      .filter(([name, environment]) => name && environment.prompt),
  );
}

export function environmentPreview(state: EnvironmentPromptState) {
  const environment = selectedEnvironment(state);
  if (!environment) return "Missing environment prompt";
  return environment.name.trim() || "Unnamed environment";
}
