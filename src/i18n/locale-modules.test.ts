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
const DEVELOP_DIGESTS = {
  es: "44bb8976c5d1a5c2d62d6f4b23affd67c68b84cab897992fd1b20a4f257fc076",
  he: "ec9c593232d41c795f96c46f2fbe5a633459aef66c0bbf527460cf33526ec884",
  hi: "1146a3658f09ce1220d993cc459afb1ff8b069332bc3ffc19293eaf410fcc411",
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
