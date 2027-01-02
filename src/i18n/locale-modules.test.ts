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

// Digests of the merged dictionaries on develop (851702acb): 557719bb plus the onboarding.descriptionManual, app.auth.signIn.oidcAction ui.workspaceRuns.* and ui.connectAgent.* keys added since, plus the ui.settings.registry* keys, minus the four app.settings.language.{english,hebrew,hindi,spanish} keys removed by web#1065, plus ui.runs.agentLabel and ui.runs.agents (web#1319), plus the system enforcement scope and state copy (issue #1211).
// Any changed string, added key or dropped key fails here.
// Updated for web#1198: ui.home.sessionExpired*, ui.home.signInAgain and ui.home.sectionLoadFailed* added to es, he and hi.
// Updated for web#1563: ui.home.errorCheer and ui.home.traceCode added; loadFailed and sectionLoadFailed descriptions changed.
const DEVELOP_DIGESTS = {
  es: "259d97286645121512600959a83c2845238005491d9bed8751028469c853816d",
  he: "4c847f8d1615159f800cc85ffea704b31a76b7a7b60421b47ba8f0c439696385",
  hi: "c1e1465eebe88a938c3f3a562a8f59a5f885e1abd462375508917b4c947ea04b",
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
