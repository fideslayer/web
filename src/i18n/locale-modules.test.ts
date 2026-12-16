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

// Digests of the merged dictionaries on develop (557719bb), taken before the codegen change.
// Any changed string, added key or dropped key fails here.
const DEVELOP_DIGESTS = {
  es: "c7bd3e0dfd03f07dfb0796154057cb87c363a5a7847cec216f083f89ea331c31",
  he: "1030f19ef63a2b1df81b1a7fa8f07b3111b2da8baeda945727496d248202be23",
  hi: "2e003d18d9e54612c363a58ee7a8d78581a625c2461509d5063b402d512181b1",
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
