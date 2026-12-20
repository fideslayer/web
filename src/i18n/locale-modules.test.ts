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

// Digests of the merged dictionaries on develop (851702acb): 557719bb plus the onboarding.descriptionManual, app.auth.signIn.oidcAction ui.workspaceRuns.* and ui.connectAgent.* keys added since.
// Any changed string, added key or dropped key fails here.
const DEVELOP_DIGESTS = {
  es: "8739f1761627ddcf2a9b653ef6bae3ccd9185811b6caa8a379a835b9665238ac",
  he: "084ccf693b16e2019c02d2fa30bfcd07c927bf3c7d65b485c83021270f5a15a5",
  hi: "b4482a897b7e45ed5efeb400b703bbd3f50b2a7ad002284c4d12abf971e5f1c9",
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
