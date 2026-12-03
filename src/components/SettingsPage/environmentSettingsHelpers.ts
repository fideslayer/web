import type { EnvironmentPromptDraft } from "../RunSetupPage/runEnvironment";
import type { TranslationKey } from "../../i18n";

export function validateEnvironmentPromptDrafts(
  environments: EnvironmentPromptDraft[],
  translate: (
    key: TranslationKey,
    variables?: Record<string, string>,
  ) => string,
) {
  const errors: string[] = [];
  const seen = new Set<string>();
  environments.forEach((environment, index) => {
    const systemName = environment.systemName?.trim() ?? "";
    const name = environment.name.trim();
    const prompt = environment.prompt.trim();
    const row = String(index + 1);
    if (!systemName)
      errors.push(translate("ui.env.errorSystemRequiredRow", { row }));
    if (!name) errors.push(translate("ui.env.errorNameRequiredRow", { row }));
    if (name && !prompt)
      errors.push(translate("ui.env.errorPromptRequired", { name }));
    if (!name) return;
    if (seen.has(name))
      errors.push(translate("ui.env.errorNameDuplicate", { name }));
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
