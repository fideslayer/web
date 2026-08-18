import type { EnvironmentSettings } from "../../api";
import type { EnvironmentPromptDraft } from "./runEnvironment";

export const defaultEnvironmentPrompts: EnvironmentPromptDraft[] = [
  {
    reference: { system_id: "primary-website", key: "staging" },
    systemName: "Primary website",
    prompt: "Use the staging target at https://stg.x.com with seeded data.",
  },
  {
    reference: { system_id: "primary-website", key: "prod" },
    systemName: "Primary website",
    prompt: "Use the production release-owner target at https://app.x.com.",
  },
];

export function normalizeEnvironmentPrompts(
  environments: EnvironmentPromptDraft[],
) {
  const normalized = environments
    .map((environment) => ({
      ...environment,
      reference: {
        key: environment.reference.key.trim(),
        system_id: environment.reference.system_id.trim(),
      },
      systemName: environment.systemName?.trim() || "Primary website",
      prompt: environment.prompt.trim(),
    }))
    .filter(
      (environment) =>
        environment.reference.system_id ||
        environment.reference.key ||
        environment.prompt,
    );
  return normalized.length > 0 ? normalized : defaultEnvironmentPrompts;
}

export function environmentSettingsToDrafts(settings: EnvironmentSettings) {
  return normalizeEnvironmentPrompts(
    (settings.environments ?? []).map((environment) => ({
      ...environment,
      systemName: environment.system_name?.trim() || undefined,
    })),
  );
}
