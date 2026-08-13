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
    siteUrl: "https://stg.x.com",
    initialPrompt: "Use staging seeded data.",
  },
  {
    id: "prod",
    systemName: "Primary website",
    name: "prod",
    accessPolicy: defaultSystemAccessPolicy,
    siteUrl: "https://app.x.com",
    initialPrompt: "Use production release-owner data.",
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
      siteUrl: environment.siteUrl?.trim() || undefined,
      initialPrompt: environment.initialPrompt.trim(),
      accessPolicy: environment.accessPolicy ?? defaultSystemAccessPolicy,
    }))
    .filter((environment) => environment.name || environment.initialPrompt);
  return normalized.length > 0 ? normalized : defaultEnvironmentPrompts;
}

export function environmentSettingsToDrafts(settings: EnvironmentSettings) {
  return normalizeEnvironmentPrompts(
    Object.entries(settings.environments).map(([name, environment]) => ({
      id: name,
      systemId: environment.system_id?.trim() || undefined,
      name,
      siteUrl: environment.site_url?.trim() || undefined,
      initialPrompt: environment.initial_prompt,
      accessPolicy: environment.access_policy ?? defaultSystemAccessPolicy,
    })),
  );
}
