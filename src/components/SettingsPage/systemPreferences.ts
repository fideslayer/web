import { LOCAL_STORAGE_KEYS } from "../../localStorageKeys";
import type { EnvironmentPromptDraft } from "../RunSetupPage/runEnvironment";

export interface UserSystemRecord {
  id: string;
  name: string;
}

function systemRecordsFromEnvironments(environments: EnvironmentPromptDraft[]) {
  const records = new Map<string, UserSystemRecord>();
  for (const environment of environments) {
    const name = environment.systemName?.trim() || "Primary website";
    records.set(name, { id: name, name });
  }
  return [...records.values()];
}

export function readUserSystems(environments: EnvironmentPromptDraft[] = []) {
  const records = new Map<string, UserSystemRecord>();
  for (const system of systemRecordsFromEnvironments(environments)) records.set(system.id, system);
  if (canUseLocalStorage()) {
    try {
      const raw = globalThis.localStorage.getItem(LOCAL_STORAGE_KEYS.systems);
      if (raw) {
        for (const system of normalizeUserSystems(JSON.parse(raw) as UserSystemRecord[])) {
          records.set(system.id, system);
        }
      }
    } catch {
      // Keep derived systems if the local cache is unreadable.
    }
  }
  return [...records.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function writeUserSystems(systems: UserSystemRecord[]) {
  const normalized = normalizeUserSystems(systems);
  if (canUseLocalStorage()) {
    globalThis.localStorage.setItem(LOCAL_STORAGE_KEYS.systems, JSON.stringify(normalized));
  }
  return normalized;
}

export function createUserSystem(systems: UserSystemRecord[], systemName: string) {
  const name = systemName.trim();
  if (!name) throw new Error("System name is required before creating a system.");
  if (systems.some((system) => system.name.trim().toLowerCase() === name.toLowerCase())) {
    throw new Error(`System ${name} already exists.`);
  }
  return writeUserSystems([...systems, { id: name, name }]);
}

function normalizeUserSystems(systems: UserSystemRecord[]) {
  const records = new Map<string, UserSystemRecord>();
  for (const system of systems) {
    const name = system.name?.trim() || system.id?.trim();
    if (!name) continue;
    records.set(name, { id: name, name });
  }
  return [...records.values()].sort((a, b) => a.name.localeCompare(b.name));
}

function canUseLocalStorage() {
  return typeof globalThis.localStorage !== "undefined";
}
