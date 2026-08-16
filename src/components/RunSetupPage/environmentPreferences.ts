import type { EnvironmentSettings } from "../../api";
import { defaultSystemAccessPolicy } from "../../systemAccessTypes";
import type { EnvironmentPromptDraft } from "./runEnvironment";

export { defaultSystemAccessPolicy } from "../../systemAccessTypes";

export const defaultEnvironmentPrompts: EnvironmentPromptDraft[] = [
  {
    id: "staging",
    systemName: "Primary website",
    name: "staging",
    accessPolicy: defaultSystemAccessPolicy,
    prompt: "Use the staging target at https://stg.x.com with seeded data.",
  },
  {
    id: "prod",
    systemName: "Primary website",
    name: "prod",
    accessPolicy: defaultSystemAccessPolicy,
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
      systemName: environment.systemName?.trim() || "Primary website",
      name: environment.name.trim(),
      prompt: environment.prompt.trim(),
      accessPolicy: environment.accessPolicy ?? defaultSystemAccessPolicy,
    }))
    .filter((environment) => environment.name || environment.prompt);
  return normalized.length > 0 ? normalized : defaultEnvironmentPrompts;
}

export function environmentSettingsToDrafts(settings: EnvironmentSettings) {
  return normalizeEnvironmentPrompts(
    Object.entries(settings.environments).map(([name, environment]) => ({
      id: name,
      systemId: environment.system_id?.trim() || undefined,
      name,
      prompt: environment.prompt,
      accessPolicy: environment.access_policy ?? defaultSystemAccessPolicy,
    })),
  );
}
