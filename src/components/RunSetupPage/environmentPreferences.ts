import type { EnvironmentSettings } from "../../api";
import type { EnvironmentPromptDraft } from "./runEnvironment";

export const defaultEnvironmentPrompts: EnvironmentPromptDraft[] = [
  {
    id: "staging",
    name: "staging",
    prompt: "Go to https://staging.x.com and use seeded data.",
  },
  {
    id: "prod",
    name: "prod",
    prompt: "Go to https://app.x.com as the release owner.",
  },
];

export function normalizeEnvironmentPrompts(
  environments: EnvironmentPromptDraft[],
) {
  const normalized = environments
    .map((environment, index) => ({
      id:
        environment.name.trim() || environment.id || `env_${String(index + 1)}`,
      name: environment.name.trim(),
      prompt: environment.prompt.trim(),
    }))
    .filter((environment) => environment.name || environment.prompt);
  return normalized.length > 0 ? normalized : defaultEnvironmentPrompts;
}

export function environmentSettingsToDrafts(settings: EnvironmentSettings) {
  return normalizeEnvironmentPrompts(
    Object.entries(settings.environments).map(([name, environment]) => ({
      id: name,
      name,
      prompt: environment.prompt,
    })),
  );
}
