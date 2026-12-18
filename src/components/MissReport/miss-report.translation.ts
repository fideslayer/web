// cspell:disable
import { useTranslation } from "../../i18n";
import { MISS_REPORT_LOCALES } from "./miss-report.translation.locales";

const MISS_REPORT_EN = {
  "ui.missReport.kicker": "Miss found late",
  "ui.missReport.area": "Area",
  "ui.missReport.since": "Missed since",
  "ui.missReport.cause": "Why it was missed",
  "ui.missReport.sinceUnknown": "Unknown",
  "ui.missReport.loading": "Loading the miss report.",
  "ui.missReport.loadFailed": "The miss report could not be loaded.",
  "ui.missReport.retry": "Try again",
  "ui.missReport.actionFailed": "That did not work. Try again.",
  "ui.missReport.rerunStarted": "Started {count} re-runs.",
  "ui.missReport.runsLabel": "Runs that said Go for this area",
  "ui.missReport.run": "Run",
  "ui.missReport.pr": "Pull request",
  "ui.missReport.said": "Said",
  "ui.missReport.improve": "Improve the System",
  "ui.missReport.apply": "Apply",
  "ui.missReport.applied": "Applied",
  "ui.missReport.record": "Record rule",
  "ui.missReport.recorded": "Recorded — not enforced yet",
  "ui.missReport.notEnforcedNote":
    "FidesLayer stores this rule. It does not change verdicts yet.",
  "ui.missReport.writeOwn": "Write your own",
  "ui.missReport.writeHint": "Describe the rule or flow to add.",
  "ui.missReport.addAction": "Add action",
  "ui.missReport.rerun": "Re-run {count} affected PRs",
  "ui.missReport.cause.no_flow": "No flow covers this area",
  "ui.missReport.cause.plan_skipped_area": "The plan skipped this area",
  "ui.missReport.cause.weak_evidence": "The evidence was too weak",
  "ui.missReport.cause.reviewer_passed_without_evidence":
    "The reviewer passed without evidence",
  "ui.missReport.cause.check_blind": "The check cannot see this problem",
  "ui.missReport.action.add_flow": "New flow",
  "ui.missReport.action.evidence_rule": "Evidence rule",
  "ui.missReport.action.plan_rule": "Plan rule",
  "ui.missReport.action.reviewer_rule": "Reviewer rule",
};

const MISS_REPORT_TRANSLATIONS: Record<string, Record<string, string>> = {
  en: MISS_REPORT_EN,
  ...MISS_REPORT_LOCALES,
};

export type MissReportTextKey = keyof typeof MISS_REPORT_EN;

export function useMissReportText() {
  const { locale } = useTranslation();
  const dictionary: Record<string, string> =
    MISS_REPORT_TRANSLATIONS[locale] ?? MISS_REPORT_EN;
  return (
    key: MissReportTextKey,
    variables: Record<string, string | number> = {},
  ) =>
    (dictionary[key] ?? MISS_REPORT_EN[key]).replace(
      /\{([a-zA-Z0-9_]+)\}/g,
      (match, name: string) => String(variables[name] ?? match),
    );
}
