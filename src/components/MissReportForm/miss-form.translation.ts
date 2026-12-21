// cspell:disable
import { useTranslation } from "../../i18n";
import { MISS_LOCALES } from "./miss-form.translation.locales";
import type { ChangeKind } from "../../coverage/coverage-types";

const MISS_EN = {
  "ui.miss.formTitle": "Report a miss found late",
  "ui.miss.formIntro":
    "Something passed that should not have. Tell us what the checks missed.",
  "ui.miss.areaKind": "Area that was missed",
  "ui.miss.description": "What was missed",
  "ui.miss.descriptionHint":
    "For example: Gmail turns addresses in the invite email into blue links.",
  "ui.miss.prNumber": "Pull request (optional)",
  "ui.miss.errorDescription": "Describe what was missed.",
  "ui.miss.errorPr": "Enter the pull request number, for example 263.",
  "ui.miss.submit": "Review the miss",
  "ui.miss.cancel": "Cancel",
  "ui.miss.kind.code": "Code",
  "ui.miss.kind.dependencies": "Dependencies",
  "ui.miss.kind.look_ui": "Look and UI",
  "ui.miss.kind.email": "Email",
  "ui.miss.kind.build_deploy": "Build and deploy",
  "ui.miss.kind.config": "Configuration",
  "ui.miss.kind.docs": "Documentation",
};

const MISS_TRANSLATIONS: Record<string, Record<string, string>> = {
  en: MISS_EN,
  ...MISS_LOCALES,
};

export type MissTextKey = keyof typeof MISS_EN;

/** The label key of each area kind. */
export const MISS_KIND_KEYS: Record<ChangeKind, MissTextKey> = {
  code: "ui.miss.kind.code",
  dependencies: "ui.miss.kind.dependencies",
  look_ui: "ui.miss.kind.look_ui",
  email: "ui.miss.kind.email",
  build_deploy: "ui.miss.kind.build_deploy",
  config: "ui.miss.kind.config",
  docs: "ui.miss.kind.docs",
};

export function useMissText() {
  const { locale } = useTranslation();
  const dictionary: Record<string, string> =
    MISS_TRANSLATIONS[locale] ?? MISS_EN;
  return (key: MissTextKey, variables: Record<string, string | number> = {}) =>
    (dictionary[key] ?? MISS_EN[key]).replace(
      /\{([a-zA-Z0-9_]+)\}/g,
      (match, name: string) => String(variables[name] ?? match),
    );
}
