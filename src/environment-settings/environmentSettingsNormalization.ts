import type {
  EnvironmentSettings,
  EnvironmentSettingsResponse,
} from "../apiTypes";

export function normalizeEnvironmentSettings(
  settings: EnvironmentSettingsResponse,
): EnvironmentSettings {
  return {
    notices: settings.notices ?? [],
    environments: (settings.environments ?? []).map((environment) => ({
      key: environment.reference.key,
      prompt: environment.prompt,
      // shortcut: Registry types system_id as string; shared entries arrive null, drop the cast after the Registry shared-list contract lands.
      system_id: (environment.reference.system_id as string | null) ?? null,
    })),
  };
}

export function serializeEnvironmentSettings(settings: EnvironmentSettings) {
  return {
    environments: settings.environments.map((environment) => ({
      prompt: environment.prompt,
      reference: { key: environment.key, system_id: environment.system_id },
    })),
  };
}
