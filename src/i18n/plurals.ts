import type { TranslationKey } from "./locales";

export interface PluralForms {
  one: TranslationKey;
  other: TranslationKey;
  two: TranslationKey;
}

// Picks the plural form for the app locale, such as Hebrew "two" or Hindi "one".
export function pluralKey(
  locale: string,
  count: number,
  forms: PluralForms,
): TranslationKey {
  const category = new Intl.PluralRules(locale).select(count);
  if (category === "one") return forms.one;
  if (category === "two") return forms.two;
  return forms.other;
}

export const accessReadinessForms: PluralForms = {
  one: "ui.system.accessReadinessCount.one",
  other: "ui.system.accessReadinessCount.other",
  two: "ui.system.accessReadinessCount.two",
};

export const environmentsReadinessForms: PluralForms = {
  one: "ui.system.environmentsReadinessCount.one",
  other: "ui.system.environmentsReadinessCount.other",
  two: "ui.system.environmentsReadinessCount.two",
};

export const flowsReadinessForms: PluralForms = {
  one: "ui.system.flowsReadinessCount.one",
  other: "ui.system.flowsReadinessCount.other",
  two: "ui.system.flowsReadinessCount.two",
};

export const reportFlowUsageForms: PluralForms = {
  one: "ui.system.reportFlowUsage.one",
  other: "ui.system.reportFlowUsage.other",
  two: "ui.system.reportFlowUsage.two",
};

export const reportsReadinessForms: PluralForms = {
  one: "ui.system.reportsReadinessCount.one",
  other: "ui.system.reportsReadinessCount.other",
  two: "ui.system.reportsReadinessCount.two",
};

export const reportsResultForms: PluralForms = {
  one: "ui.system.reportsResultCount.one",
  other: "ui.system.reportsResultCount.other",
  two: "ui.system.reportsResultCount.two",
};

export const runHistoryReadinessForms: PluralForms = {
  one: "ui.system.runHistoryReadinessCount.one",
  other: "ui.system.runHistoryReadinessCount.other",
  two: "ui.system.runHistoryReadinessCount.two",
};

export const runHistoryResultsForms: PluralForms = {
  one: "ui.system.runHistoryResults.one",
  other: "ui.system.runHistoryResults.other",
  two: "ui.system.runHistoryResults.two",
};

export const runsActiveForms: PluralForms = {
  one: "ui.system.runsActive.one",
  other: "ui.system.runsActive.other",
  two: "ui.system.runsActive.two",
};

export const runsNeedAttentionForms: PluralForms = {
  one: "ui.system.runsNeedAttention.one",
  other: "ui.system.runsNeedAttention.other",
  two: "ui.system.runsNeedAttention.two",
};

export const runsReadinessForms: PluralForms = {
  one: "ui.system.runsReadinessCount.one",
  other: "ui.system.runsReadinessCount.other",
  two: "ui.system.runsReadinessCount.two",
};

export const setupProgressForms: PluralForms = {
  one: "ui.system.setupProgress.one",
  other: "ui.system.setupProgress.other",
  two: "ui.system.setupProgress.two",
};

export const workspaceReportsResultForms: PluralForms = {
  one: "ui.workspaceReports.resultCount.one",
  other: "ui.workspaceReports.resultCount.other",
  two: "ui.workspaceReports.resultCount.two",
};

export const reviewArtifactsReadyForms: PluralForms = {
  one: "ui.run.reviewArtifactsReady.one",
  other: "ui.run.reviewArtifactsReady.other",
  two: "ui.run.reviewArtifactsReady.two",
};
