import type { EnvironmentPromptDraft } from "../../RunSetupPage/runEnvironment";

export function validateEnvironmentPromptDrafts(
  environments: EnvironmentPromptDraft[],
) {
  const errors: string[] = [];
  const seen = new Set<string>();
  environments.forEach((environment, index) => {
    const name = environment.name.trim();
    const prompt = environment.prompt.trim();
    if (!name)
      errors.push(`Environment name is required for row ${index + 1}.`);
    if (name && !prompt) errors.push(`Initial prompt is required for ${name}.`);
    if (!name) return;
    // The same key may exist in a System list and in the shared list.
    const scoped = `${environment.systemId ?? ""}/${name}`;
    if (seen.has(scoped))
      errors.push(`Environment name ${name} is duplicated.`);
    seen.add(scoped);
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
