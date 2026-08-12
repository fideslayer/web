import type { EnvironmentPromptDraft } from "../RunSetupPage/runEnvironment";

export function validateEnvironmentPromptDrafts(
  environments: EnvironmentPromptDraft[],
) {
  const errors: string[] = [];
  const seen = new Set<string>();
  environments.forEach((environment, index) => {
    const systemName = environment.systemName?.trim() ?? "";
    const name = environment.name.trim();
    const prompt = environment.initialPrompt.trim();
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

export function uniqueEnvironmentId(
  environments: EnvironmentPromptDraft[],
  name: string,
) {
  const base =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "") || "environment";
  const existing = new Set(environments.map((environment) => environment.id));
  let candidate = base;
  let suffix = 2;
  while (existing.has(candidate)) {
    candidate = `${base}_${suffix}`;
    suffix += 1;
  }
  return candidate;
}

export function extractFirstUrl(value: string) {
  return value.match(/https?:\/\/[^\s)]+/)?.[0] ?? "";
}
