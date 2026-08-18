import type { DeploymentEnvironment, EnvironmentRef } from "../../api";
// screenshot-policy: nonvisual-query-rewire — EnvironmentRef preserves the existing selection UI.
import {
  environmentKey,
  environmentLabel,
  environmentRefId,
  environmentSystemId,
  sameEnvironmentRef,
  updateEnvironmentReference,
} from "../../environmentRef";

export interface EnvironmentPromptDraft extends DeploymentEnvironment {
  systemName?: string;
}

export interface EnvironmentPromptState {
  selectedEnvironment: EnvironmentRef | null;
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
  const selected = state.environments.find((environment) =>
    sameEnvironmentRef(environment.reference, state.selectedEnvironment),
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
  return environmentKey(selectedEnvironment(state)?.reference);
}

export function updateEnvironment(
  state: EnvironmentPromptState,
  reference: EnvironmentRef,
  patch: Partial<EnvironmentPromptDraft>,
) {
  return state.environments.map((environment) =>
    sameEnvironmentRef(environment.reference, reference)
      ? {
          ...environment,
          ...patch,
          reference: patch.reference
            ? { ...environment.reference, ...patch.reference }
            : environment.reference,
        }
      : environment,
  );
}

export function removeEnvironment<T extends EnvironmentPromptState>(
  state: T,
  reference: EnvironmentRef,
): T {
  const environments = state.environments.filter(
    (environment) => !sameEnvironmentRef(environment.reference, reference),
  );
  const selected = environments[0];
  return {
    ...state,
    environments,
    selectedEnvironment: selected?.reference ?? null,
    selectedSystemName: systemName(selected),
  };
}

export function selectedEnvironment(
  state: EnvironmentPromptState,
): EnvironmentPromptDraft | undefined {
  const exact = state.environments.find((environment) =>
    sameEnvironmentRef(environment.reference, state.selectedEnvironment),
  );
  if (exact) return exact;
  return environmentsForSystem(state)[0] ?? state.environments[0];
}

export function environmentSettings(state: EnvironmentPromptState) {
  return {
    environments: state.environments
      .map((environment) => ({
        ...environment,
        prompt: environment.prompt.trim(),
        reference: {
          key: environmentKey(environment.reference),
          system_id: environmentSystemId(environment.reference),
        },
      }))
      .filter(
        (environment) =>
          environment.reference.system_id &&
          environment.reference.key &&
          environment.prompt,
      ),
  };
}

export function environmentPreview(state: EnvironmentPromptState) {
  const environment = selectedEnvironment(state);
  if (!environment) return "Missing system environment";
  const key = environmentLabel(environment.reference) || "Unnamed environment";
  return `${systemName(environment)} · ${key}`;
}

export function environmentSelectionId(environment: EnvironmentPromptDraft) {
  return environmentRefId(environment.reference);
}

export function updateEnvironmentKeyValue(
  environment: EnvironmentPromptDraft,
  key: string,
) {
  return updateEnvironmentReference(environment, { key });
}
