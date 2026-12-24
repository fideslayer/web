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

// Digests of the merged dictionaries on develop (851702acb): 557719bb plus the onboarding.descriptionManual, app.auth.signIn.oidcAction ui.workspaceRuns.* and ui.connectAgent.* keys added since, plus the ui.settings.registry* keys, minus the four app.settings.language.{english,hebrew,hindi,spanish} keys removed by web#1065, plus ui.runs.agentLabel and ui.runs.agents (web#1319), plus ui.report.stepComplete, ui.report.stepPending, ui.report.stepRunning and ui.report.stepBlocked, plus ui.report.stepIncomplete (issue #1280).
// Any changed string, added key or dropped key fails here.
const DEVELOP_DIGESTS = {
  es: "e67b83fc55c34683f8144a66b66cabf48103aa27eb0651d0358eae3a31257cda",
  he: "0928765f88bffc584f3fb75b1bc75990732c7f4da489f401c68072d3b0d53dad",
  hi: "34098348572981843ea34182fb0881e4319d18f8bd93107ef86e39026736da03",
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
