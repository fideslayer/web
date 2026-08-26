import type {
  EnvironmentSettings,
  EnvironmentSettingsResponse,
  FlowEnvironment,
} from "./apiTypes";

export function normalizeEnvironmentSettings(
  settings: EnvironmentSettingsResponse,
): EnvironmentSettings {
  if (!Array.isArray(settings.environments)) {
    return { environments: settings.environments ?? {} };
  }

  const environments: Record<string, FlowEnvironment> = {};
  for (const environment of settings.environments) {
    const key = environment.reference.key;
    if (environments[key]) {
      throw new Error(`Registry returned duplicate Environment key: ${key}`);
    }
    environments[key] = {
      prompt: environment.prompt,
      system_id: environment.reference.system_id,
    };
  }
  return { environments };
}

export function serializeEnvironmentSettings(settings: EnvironmentSettings) {
  return {
    environments: Object.entries(settings.environments).map(
      ([key, environment]) => {
        if (!environment.system_id) {
          throw new Error(`Environment ${key} has no owning System id`);
        }
        return {
          prompt: environment.prompt,
          reference: { key, system_id: environment.system_id },
        };
      },
    ),
  };
}
