import type { EnvironmentPromptDraft } from "./dogfoodEnvironment";

const ENVIRONMENT_STORAGE_KEY = "startup:web:environment-prompts";

export const defaultEnvironmentPrompts: EnvironmentPromptDraft[] = [
  {
    id: "staging",
    name: "staging",
    initialPrompt: "Run against https://stg.x.com using staging seeded data.",
  },
  {
    id: "prod",
    name: "prod",
    initialPrompt: "Run against https://app.x.com using production release-owner data.",
  },
];

function normalizeEnvironmentPrompts(environments: EnvironmentPromptDraft[]) {
  const normalized = environments
    .map((environment, index) => ({
      id: environment.id || `env_${String(index + 1)}`,
      name: environment.name.trim(),
      initialPrompt: environment.initialPrompt.trim(),
    }))
    .filter((environment) => environment.name || environment.initialPrompt);
  return normalized.length > 0 ? normalized : defaultEnvironmentPrompts;
}

export function readEnvironmentPrompts() {
  if (!canUseLocalStorage()) return defaultEnvironmentPrompts;
  try {
    const raw = globalThis.localStorage.getItem(ENVIRONMENT_STORAGE_KEY);
    if (!raw) return defaultEnvironmentPrompts;
    return normalizeEnvironmentPrompts(JSON.parse(raw) as EnvironmentPromptDraft[]);
  } catch {
    return defaultEnvironmentPrompts;
  }
}

export function writeEnvironmentPrompts(environments: EnvironmentPromptDraft[]) {
  const normalized = normalizeEnvironmentPrompts(environments);
  if (canUseLocalStorage()) {
    globalThis.localStorage.setItem(ENVIRONMENT_STORAGE_KEY, JSON.stringify(normalized));
  }
  return normalized;
}

export function resetEnvironmentPrompts() {
  if (canUseLocalStorage()) globalThis.localStorage.removeItem(ENVIRONMENT_STORAGE_KEY);
  return defaultEnvironmentPrompts;
}

function canUseLocalStorage() {
  return typeof globalThis.localStorage !== "undefined";
}
