import { createHash } from "node:crypto";
import { expect, test } from "vitest";
import { TRANSLATIONS_LOCALES } from "./translation.locales";
import { TRANSLATIONS_ES } from "./locales/es.generated";
import { TRANSLATIONS_HE } from "./locales/he.generated";
import { TRANSLATIONS_HI } from "./locales/hi.generated";

const GENERATED = {
  es: TRANSLATIONS_ES,
  he: TRANSLATIONS_HE,
  hi: TRANSLATIONS_HI,
};

// Digests of the merged dictionaries on develop (851702acb): 557719bb plus the onboarding.descriptionManual, app.auth.signIn.oidcAction ui.workspaceRuns.* and ui.connectAgent.* keys added since, plus the ui.settings.registry* keys, minus the four app.settings.language.{english,hebrew,hindi,spanish} keys removed by web#1065, plus ui.runs.agentLabel and ui.runs.agents (web#1319), plus ui.report.stepComplete and ui.report.stepPending (issue #1280).
// Any changed string, added key or dropped key fails here.
const DEVELOP_DIGESTS = {
  es: "9c3be208b20c0b91e05db850f39ddbe41e1ae1f95bade276d92a64a414494563",
  he: "3b5ac99e4220c82a96d25764569d2a4666799217d2daeb6cfaf296080ffdf3b3",
  hi: "76b36aa22727648bca9adacac00ac2cd165460b6318e0cc1c40502de7089a175",
};

const digest = (dictionary: Record<string, string>): string => {
  const keys = Object.keys(dictionary);
  keys.sort();
  const sorted = keys.map((key): [string, string] => [key, dictionary[key]]);
  return createHash("sha256")
    .update(JSON.stringify(Object.fromEntries(sorted)))
    .digest("hex");
};

test.each(["es", "he", "hi"] as const)(
  "%s generated module matches the catalogs (drift check)",
  (locale) => {
    expect(GENERATED[locale]).toEqual(TRANSLATIONS_LOCALES[locale]);
  },
);

test.each(["es", "he", "hi"] as const)(
  "%s dictionary matches develop",
  (locale) => {
    expect(digest(GENERATED[locale])).toBe(DEVELOP_DIGESTS[locale]);
  },
);
