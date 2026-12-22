import type {
  EnvironmentSettings,
  EnvironmentSettingsResponse,
} from "../apiTypes";

export function normalizeEnvironmentSettings(
  settings: EnvironmentSettingsResponse,
): EnvironmentSettings {
  return {
    notices: settings.notices ?? [],
    environments: (settings.environments ?? []).map((environment) => {
      // Shared entries arrive null, although the Registry type says string.
      const systemId: string | null = environment.reference.system_id;
      return {
        key: environment.reference.key,
        prompt: environment.prompt,
        system_id: systemId ?? null,
      };
    }),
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
