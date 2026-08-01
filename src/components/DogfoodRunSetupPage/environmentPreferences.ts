import { api } from "../../api";
import type { EnvironmentSettings, SystemAccessPolicy } from "../../api";
import { LOCAL_STORAGE_KEYS } from "../../localStorageKeys";
import { environmentMap, type EnvironmentPromptDraft } from "./dogfoodEnvironment";

export const defaultEnvironmentPrompts: EnvironmentPromptDraft[] = [
  {
    id: "staging",
    systemName: "Primary website",
    name: "staging",
    initialPrompt: "Run against https://stg.x.com using staging seeded data.",
  },
  {
    id: "prod",
    systemName: "Primary website",
    name: "prod",
    initialPrompt: "Run against https://app.x.com using production release-owner data.",
  },
];

export const defaultSystemAccessPolicy: SystemAccessPolicy = {
  workspace_id: "default",
  grants: {
    view_system: roleGrants(["admin", "editor", "runner", "viewer"]),
    edit_system: roleGrants(["admin", "editor"]),
    manage_environments: roleGrants(["admin", "editor"]),
    create_flow: roleGrants(["admin", "editor"]),
    edit_flow: roleGrants(["admin", "editor"]),
    trigger_run: roleGrants(["admin", "editor", "runner"]),
    view_report: roleGrants(["admin", "editor", "runner", "viewer"]),
    manage_access: roleGrants(["admin"]),
  },
};

function roleGrants(roles: string[]) {
  return roles.map((role) => ({ required: { system_role: role } }));
}

function normalizeEnvironmentPrompts(environments: EnvironmentPromptDraft[]) {
  const normalized = environments
    .map((environment, index) => ({
      id: environment.id || `env_${String(index + 1)}`,
      systemName: environment.systemName?.trim() || "Primary website",
      name: environment.name.trim(),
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
