import type { EnvironmentPromptDraft } from "../RunSetupPage/runEnvironment";
import type { EnvironmentRef } from "../../api";
import { environmentKey } from "../../environmentRef";

export function validateEnvironmentPromptDrafts(
  environments: EnvironmentPromptDraft[],
) {
  const errors: string[] = [];
  const seen = new Set<string>();
  environments.forEach((environment, index) => {
    const systemName = environment.systemName?.trim() ?? "";
    const name = environmentKey(environment.reference);
    const prompt = environment.prompt.trim();
    if (!systemName)
      errors.push(`System name is required for row ${index + 1}.`);
    if (!name)
      errors.push(`Environment name is required for row ${index + 1}.`);
    if (name && !prompt) errors.push(`Initial prompt is required for ${name}.`);
    if (!name) return;
    if (seen.has(name)) errors.push(`Environment name ${name} is duplicated.`);
    seen.add(name);
  });
  return errors;
}

export function uniqueEnvironmentRef(
  environments: EnvironmentPromptDraft[],
  systemId: string,
  name: string,
): EnvironmentRef {
  const base =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "") || "environment";
  const existing = new Set(
    environments
      .filter((environment) => environment.reference.system_id === systemId)
      .map((environment) => environment.reference.key),
  );
  let candidate = base;
  let suffix = 2;
  while (existing.has(candidate)) {
    candidate = `${base}_${suffix}`;
    suffix += 1;
  }
  return { system_id: systemId, key: candidate };
}
