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

// Digests of the merged dictionaries on develop (851702acb): 557719bb plus the onboarding.descriptionManual, app.auth.signIn.oidcAction ui.workspaceRuns.* and ui.connectAgent.* keys added since, plus the ui.settings.registry* keys, minus the four app.settings.language.{english,hebrew,hindi,spanish} keys removed by web#1065, plus ui.runs.agentLabel and ui.runs.agents (web#1319).
// Any changed string, added key or dropped key fails here.
const DEVELOP_DIGESTS = {
  es: "19933187e108e65202d993177e05515a6b5ae7fd8e46042f587a29f1b8c0a04b",
  he: "48c59a86e2023e2df27e7ea222560b4ff776c83d6b4a2dced11dadd5823a6d3d",
  hi: "7dec3f4dd8da4bb133f3914e1a625fbe38e0eae966cb36a6b58583bf5886767b",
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
