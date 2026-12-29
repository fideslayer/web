// cspell:disable
import { useTranslation } from "../../i18n";
import { COVERAGE_LOCALES } from "./coverage.translation.locales";
import { OWNER_LOCALES } from "./owner-label/coverage.owner-labels.translation";
import {
  COVERAGE_STATE_EN,
  COVERAGE_STATE_LOCALES,
} from "./word-state/coverage-state.translation";

const BASE_EN = {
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
  "ui.coverage.reasonNotCheckedYet":
    "{count} of {total} changed areas are not checked yet.",
  "ui.coverage.reasonFailed":
    "{count} of {total} changed areas failed their check.",
  "ui.coverage.reasonNoPlan": "No changed areas are planned for this PR.",
  "ui.coverage.rule":
    "Go only when every changed area has a passing check with evidence. A missing check is a No-Go, not a pass.",
  "ui.coverage.whoSaidPass": "Who said pass",
  "ui.coverage.reviewerAgent": "{owner}'s Agent",
  "ui.coverage.reviewerAgentUnknownOwner": "Agent of an unknown owner",
  "ui.coverage.reviewerAgentOtherMember": "Another member's Agent",
  "ui.coverage.reviewerAgentYou": "Your Agent",
  "ui.coverage.reviewerHuman": "{name}",
  "ui.coverage.reviewerNone": "Nobody has reviewed this run.",
  "ui.coverage.selfApproved": "The agent reviewed its own run.",
  "ui.coverage.selfApprovedYou": "Your Agent reviewed its own run.",
  "ui.coverage.selfApprovedBy": "{owner}'s Agent reviewed its own run.",
  "ui.coverage.selfApprovedMember":
    "A team member's Agent reviewed its own run.",
  "ui.coverage.evidence": "Evidence",
  "ui.coverage.evidenceCount": "{files} files, {notes} text notes.",
  "ui.coverage.strength": "Strength: {strength}",
  "ui.coverage.strengthStrong": "strong",
  "ui.coverage.strengthStandard": "standard",
  "ui.coverage.strengthWeaker": "weaker",
  "ui.coverage.toReachGo": "To reach Go",
  "ui.coverage.runFlow": "Run “{flow}”",
  "ui.coverage.addFlow": "Add a flow for “{area}”",
  "ui.coverage.nothingLeft": "Nothing left to run.",
  "ui.coverage.startOne": "Start 1 missing run",
  "ui.coverage.startMany": "Start {count} missing runs",
  "ui.coverage.wordRunning": "RUNNING",
  "ui.coverage.wordPending": "PENDING",
  "ui.coverage.loading": "Loading the verdict for this commit.",
  "ui.coverage.errorTitle": "The verdict could not be loaded",
  "ui.coverage.errorBody":
    "This is not something you did. Try again in a moment.",
  "ui.coverage.traceCode": "Trace code {code}",
  "ui.coverage.retry": "Try again",
};

const COVERAGE_EN = { ...BASE_EN, ...COVERAGE_STATE_EN };

const COVERAGE_TRANSLATIONS: Record<string, Record<string, string>> = {
  en: COVERAGE_EN,
  ...Object.fromEntries(
    Object.entries(COVERAGE_LOCALES).map(([locale, texts]) => [
      locale,
      { ...texts, ...COVERAGE_STATE_LOCALES[locale], ...OWNER_LOCALES[locale] },
    ]),
  ),
};

export type CoverageTextKey = keyof typeof COVERAGE_EN;

export function useCoverageText() {
  const { locale } = useTranslation();
  const translations: Record<
    string,
    Record<string, string>
  > = COVERAGE_TRANSLATIONS;
  const dictionary = translations[locale] ?? COVERAGE_EN;
  return (
    key: CoverageTextKey,
    variables: Record<string, string | number> = {},
  ) =>
    (dictionary[key] ?? COVERAGE_EN[key]).replace(
      /\{([a-zA-Z0-9_]+)\}/g,
      (match, name: string) => String(variables[name] ?? match),
    );
}
