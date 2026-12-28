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
const DEVELOP_DIGESTS = {
  es: "765116759ecfd0e7d5349b8a35232ff4e1d1e9e728a8d58fbe88886d06c42df2",
  he: "ebbea5238c886af4c639ecd9c8270dadd4c92a72640a2827647a7ceb49821431",
  hi: "014d289f1d59bab5dc5a1c4b6a16d74d89557997d7e372d44379bc9841245a19",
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
