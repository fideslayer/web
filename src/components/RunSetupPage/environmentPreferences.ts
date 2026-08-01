import { api } from "../../api";
import type { EnvironmentSettings } from "../../api";
import { LOCAL_STORAGE_KEYS } from "../../localStorageKeys";
import { defaultSystemAccessPolicy } from "../../systemAccessTypes";
import { environmentMap } from "./runEnvironment";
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

function normalizeEnvironmentPrompts(environments: EnvironmentPromptDraft[]) {
  const normalized = environments
    .map((environment, index) => ({
      id: environment.id || `env_${String(index + 1)}`,
      systemName: environment.systemName?.trim() || "Primary website",
      name: environment.name.trim(),
      siteUrl: environment.siteUrl?.trim() || undefined,
      initialPrompt: environment.initialPrompt.trim(),
      accessPolicy: environment.accessPolicy ?? defaultSystemAccessPolicy,
    }))
    .filter((environment) => environment.name || environment.initialPrompt);
  return normalized.length > 0 ? normalized : defaultEnvironmentPrompts;
}

export function readEnvironmentPrompts() {
  if (!canUseLocalStorage()) return defaultEnvironmentPrompts;
  try {
    const raw = globalThis.localStorage.getItem(LOCAL_STORAGE_KEYS.environmentPrompts);
    if (!raw) return defaultEnvironmentPrompts;
    return normalizeEnvironmentPrompts(JSON.parse(raw) as EnvironmentPromptDraft[]);
  } catch {
    return defaultEnvironmentPrompts;
  }
}

export async function loadEnvironmentPrompts() {
  try {
    const settings = await api.getEnvironmentSettings();
    const environments = settingsToDrafts(settings);
    cacheEnvironmentPrompts(environments);
    return environments;
  } catch {
    return readEnvironmentPrompts();
  }
}

export async function writeEnvironmentPrompts(environments: EnvironmentPromptDraft[]) {
  const normalized = normalizeEnvironmentPrompts(environments);
  const settings = await api.updateEnvironmentSettings({
    environments: environmentMap({ environments: normalized, selectedEnvironment: normalized[0]?.id ?? "" }),
  });
  const saved = settingsToDrafts(settings);
  cacheEnvironmentPrompts(saved);
  return saved;
}

export async function resetEnvironmentPrompts() {
  return writeEnvironmentPrompts(defaultEnvironmentPrompts);
}

function settingsToDrafts(settings: EnvironmentSettings) {
  const drafts = Object.entries(settings.environments).map(([name, environment]) => ({
    id: name,
    systemName: environment.system_name?.trim() || "Primary website",
    name,
    siteUrl: environment.site_url?.trim() || undefined,
    initialPrompt: environment.initial_prompt,
    accessPolicy: environment.access_policy ?? defaultSystemAccessPolicy,
  }));
  return normalizeEnvironmentPrompts(drafts);
}

function cacheEnvironmentPrompts(environments: EnvironmentPromptDraft[]) {
  if (canUseLocalStorage()) {
    globalThis.localStorage.setItem(LOCAL_STORAGE_KEYS.environmentPrompts, JSON.stringify(environments));
  }
}

function canUseLocalStorage() {
  return typeof globalThis.localStorage !== "undefined";
}
