// cspell:disable
import { useTranslation } from "../../i18n";
import { PLAN_LOCALES } from "./plan.translation.locales";

const PLAN_EN = {
  "ui.plan.label": "Plan",
  "ui.plan.tableLabel": "Changed areas and the flow that covers each",
  "ui.plan.area": "Changed area",
  "ui.plan.decision": "Decision",
  "ui.plan.statePlanning": "Planning",
  "ui.plan.stateDraft": "Plan saved, waiting for approval",
  "ui.plan.approvedAgent": "Plan approved by the agent",
  "ui.plan.approvedHuman": "Plan approved by a person",
  "ui.plan.waiting":
    "The agent reads the pull request and lists each changed area. The run starts after it approves the plan.",
  "ui.plan.covered": "Covered",
  "ui.plan.noFlow": "No flow yet",
  "ui.plan.notApplicable": "Not applicable",
  "ui.plan.proposedDraft": "Proposed flow: {flow} (draft)",
  "ui.plan.proposedAccepted": "Proposed flow: {flow} (accepted)",
  "ui.plan.noProposal": "No flow is proposed.",
  "ui.plan.artifact": "{kind}: {title} · step {step}",
  "ui.plan.artifact.screenshot": "Screenshot",
  "ui.plan.artifact.video": "Video",
  "ui.plan.artifact.build_log": "Build log",
  "ui.plan.artifact.test_summary": "Test summary",
  "ui.plan.humanSoon":
    "Coming soon: a person approves the plan before the run starts.",
};

const PLAN_TRANSLATIONS: Record<string, Record<string, string>> = {
  en: PLAN_EN,
  ...PLAN_LOCALES,
};

export type PlanTextKey = keyof typeof PLAN_EN;

export function usePlanText() {
  const { locale } = useTranslation();
  const translations: Record<
    string,
    Record<string, string>
  > = PLAN_TRANSLATIONS;
  const dictionary = translations[locale] ?? PLAN_EN;
  return (key: PlanTextKey, variables: Record<string, string | number> = {}) =>
    (dictionary[key] ?? PLAN_EN[key]).replace(
      /\{([a-zA-Z0-9_]+)\}/g,
      (match, name: string) => String(variables[name] ?? match),
    );
}
