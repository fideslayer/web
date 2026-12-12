import { expect, test } from "vitest";
import en from "./locales/en.json";
import es from "./locales/es.json";
import he from "./locales/he.json";
import hi from "./locales/hi.json";

// Enforces that every catalog in locales/ has non-empty values, and that each non-English
// catalog has en.json's keys and the same {placeholders} as en for each key.
const reference: Record<string, string> = en;
const catalogs: Record<string, Record<string, string>> = { es, he, hi };
const PLACEHOLDER = /\{([a-zA-Z0-9_]+)\}/g;

function placeholders(template: string) {
  return [...template.matchAll(PLACEHOLDER)].map((match) => match[1]).sort();
}

test.each(Object.entries(catalogs))(
  "%s has the same keys as en",
  (_, catalog) => {
    expect(Object.keys(catalog).sort()).toEqual(Object.keys(reference).sort());
  },
);

test.each(Object.entries({ en: reference, ...catalogs }))(
  "%s has no empty values",
  (_, catalog) => {
    for (const [key, value] of Object.entries(catalog)) {
      expect(value.trim(), key).not.toBe("");
    }
  },
);

test.each(Object.entries(catalogs))(
  "%s keeps en placeholders",
  (_, catalog) => {
    for (const [key, value] of Object.entries(reference)) {
      expect(placeholders(catalog[key] ?? ""), key).toEqual(
        placeholders(value),
      );
    }
  },
);
