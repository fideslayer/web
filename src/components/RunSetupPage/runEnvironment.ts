import type { SystemAccessPolicy } from "../../systemAccessTypes";

export interface EnvironmentPromptDraft {
  id: string;
  accessPolicy?: SystemAccessPolicy | null;
  systemName?: string;
  name: string;
  initialPrompt: string;
}

export interface EnvironmentPromptState {
  selectedEnvironment: string;
  environments: EnvironmentPromptDraft[];
}

export function selectedEnvironmentKey(state: EnvironmentPromptState): string {
  return selectedEnvironment(state)?.name.trim() || state.selectedEnvironment;
}

export function updateEnvironment(state: EnvironmentPromptState, id: string, patch: Partial<EnvironmentPromptDraft>) {
  return state.environments.map((environment) => environment.id === id ? { ...environment, ...patch } : environment);
}

export function removeEnvironment<T extends EnvironmentPromptState>(state: T, id: string): T {
  const environments = state.environments.filter((environment) => environment.id !== id);
  return { ...state, environments, selectedEnvironment: environments[0]?.id ?? "" };
}

export function selectedEnvironment(state: EnvironmentPromptState) {
  return state.environments.find((environment) => environment.id === state.selectedEnvironment) ?? state.environments[0];
}

export function environmentMap(state: EnvironmentPromptState) {
  return Object.fromEntries(
    state.environments
      .map((environment) => [environment.name.trim(), {
        access_policy: environment.accessPolicy ?? undefined,
        initial_prompt: environment.initialPrompt.trim(),
        runtime: "kubernetes",
        system_name: environment.systemName?.trim() || undefined,
      }] as const)
      .filter(([name, environment]) => name && environment.initial_prompt),
  );
}

export function environmentPreview(state: EnvironmentPromptState) {
  const environment = selectedEnvironment(state);
  if (!environment) return "Missing environment prompt";
  const name = environment.name.trim() || "Unnamed environment";
  return `${name}: ${environment.initialPrompt.trim() || "Missing initial prompt"}`;
}

export function selectedSiteUrl(state: EnvironmentPromptState) {
  return extractFirstUrl(selectedEnvironment(state)?.initialPrompt ?? "") ?? "";
}

export function extractFirstUrl(prompt: string) {
  return prompt
    .split(/\s+/)
    .find((word) => word.startsWith("https://") || word.startsWith("http://"))
    ?.replace(/[.,)\]]+$/, "") ?? null;
}
