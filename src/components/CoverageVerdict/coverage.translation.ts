// cspell:disable
import { useTranslation } from "../../i18n";
import { COVERAGE_LOCALES } from "./coverage.translation.locales";

const COVERAGE_EN = {
  "ui.coverage.tableLabel": "Changed areas and what checked them",
  "ui.coverage.changes": "What this PR changes",
  "ui.coverage.checkedBy": "What checked it",
  "ui.coverage.status": "Status",
  "ui.coverage.nothing": "Nothing",
  "ui.coverage.statusChecked": "Checked",
  "ui.coverage.statusNotChecked": "Not checked",
  "ui.coverage.statusFailed": "Failed",
  "ui.coverage.statusNotApplicable": "Not applicable",
  "ui.coverage.reasonGo": "All {total} changed areas have a passing check.",
  "ui.coverage.reasonNotChecked":
    "{count} of {total} changed areas were never checked.",
  "ui.coverage.reasonFailed":
    "{count} of {total} changed areas failed their check.",
  "ui.coverage.reasonNoPlan": "No changed areas are planned for this PR.",
  "ui.coverage.rule":
    "Go only when every changed area has a passing check with evidence. A missing check is a No-Go, not a pass.",
};

const COVERAGE_TRANSLATIONS: Record<string, Record<string, string>> = {
  en: COVERAGE_EN,
  ...COVERAGE_LOCALES,
};

type Locale = keyof typeof COVERAGE_TRANSLATIONS;

export type CoverageTextKey = keyof typeof COVERAGE_EN;

export function useCoverageText() {
  const { locale } = useTranslation();
  const dictionary: Record<string, string> =
    COVERAGE_TRANSLATIONS[locale as Locale] ?? COVERAGE_EN;
  return (
    key: CoverageTextKey,
    variables: Record<string, string | number> = {},
  ) =>
    (dictionary[key] ?? COVERAGE_EN[key]).replace(
      /\{([a-zA-Z0-9_]+)\}/g,
      (match, name: string) => String(variables[name] ?? match),
    );
}
