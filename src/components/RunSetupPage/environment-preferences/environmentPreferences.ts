import type { EnvironmentSettings } from "../../../api";
import type { EnvironmentPromptDraft } from "../runEnvironment";

export const defaultEnvironmentPrompts: EnvironmentPromptDraft[] = [
  {
    id: "staging",
    name: "staging",
    prompt: "Use the staging target at https://stg.x.com with seeded data.",
  },
  {
    id: "prod",
    name: "prod",
    prompt: "Use the production release-owner target at https://app.x.com.",
  },
];

export function normalizeEnvironmentPrompts(
  environments: EnvironmentPromptDraft[],
) {
  const normalized = environments
    .map((environment, index) => ({
      id: environment.id || `env_${String(index + 1)}`,
      systemId: environment.systemId?.trim() || undefined,
      name: environment.name.trim(),
      prompt: environment.prompt.trim(),
    }))
    .filter((environment) => environment.name || environment.prompt);
  return normalized.length > 0 ? normalized : defaultEnvironmentPrompts;
}

export function environmentSettingsToDrafts(settings: EnvironmentSettings) {
  return normalizeEnvironmentPrompts(
    settings.environments.map((environment, index) => ({
      id: `env_${String(index + 1)}`,
      systemId: environment.system_id ?? undefined,
      name: environment.key,
      prompt: environment.prompt,
    })),
  );
}
