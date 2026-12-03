import type { TranslationKey } from "../../i18n";

export interface PluralForms {
  one: TranslationKey;
  other: TranslationKey;
  two: TranslationKey;
}

export const artifactCountForms: PluralForms = {
  one: "ui.release.artifactCount.one",
  other: "ui.release.artifactCount.other",
  two: "ui.release.artifactCount.two",
};

export const questionCardForms: PluralForms = {
  one: "ui.release.questionCards.one",
  other: "ui.release.questionCards.other",
  two: "ui.release.questionCards.two",
};

export const blockingIssueForms: PluralForms = {
  one: "ui.release.blockingIssue.one",
  other: "ui.release.blockingIssue.other",
  two: "ui.release.blockingIssue.two",
};

export const flowCountForms: PluralForms = {
  one: "ui.release.flowCount.one",
  other: "ui.release.flowCount.other",
  two: "ui.release.flowCount.two",
};

export const runCountForms: PluralForms = {
  one: "ui.release.runCount.one",
  other: "ui.release.runCount.other",
  two: "ui.release.runCount.two",
};

export const summaryLineForms: PluralForms = {
  one: "ui.release.summaryLine.one",
  other: "ui.release.summaryLine.other",
  two: "ui.release.summaryLine.two",
};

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

export const missingRequiredForms: PluralForms = {
  one: "ui.capture.missingRequired.one",
  other: "ui.capture.missingRequired.other",
  two: "ui.capture.missingRequired.two",
};

export const missingOptionalForms: PluralForms = {
  one: "ui.capture.missingOptional.one",
  other: "ui.capture.missingOptional.other",
  two: "ui.capture.missingOptional.two",
};
