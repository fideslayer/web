import { api } from "../../api";
import type { EnvironmentSettings } from "../../api";
import { LOCAL_STORAGE_KEYS } from "../../localStorageKeys";
import { environmentMap, type EnvironmentPromptDraft } from "./dogfoodEnvironment";

export const defaultEnvironmentPrompts: EnvironmentPromptDraft[] = [
  {
    id: "staging",
    name: "staging",
    runtime: "docker",
    initialPrompt: "Run against https://stg.x.com using staging seeded data.",
  },
  {
    id: "prod",
    name: "prod",
    runtime: "kubernetes",
    initialPrompt: "Run against https://app.x.com using production release-owner data.",
  },
];

function normalizeEnvironmentPrompts(environments: EnvironmentPromptDraft[]) {
  const normalized = environments
    .map((environment, index) => ({
      id: environment.id || `env_${String(index + 1)}`,
      name: environment.name.trim(),
      runtime: (environment.runtime === "kubernetes" ? "kubernetes" : "docker") as EnvironmentPromptDraft["runtime"],
      initialPrompt: environment.initialPrompt.trim(),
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
    name,
    runtime: (environment.runtime === "kubernetes" ? "kubernetes" : "docker") as EnvironmentPromptDraft["runtime"],
    initialPrompt: environment.initial_prompt,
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
