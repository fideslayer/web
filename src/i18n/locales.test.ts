import { expect, test } from "vitest";
import en from "./locales/en.json";
import es from "./locales/es.json";
import he from "./locales/he.json";
import hi from "./locales/hi.json";
import { setActiveLocale, translate } from "./locales";

const catalogs = { es, he, hi };
const PLACEHOLDER = /\{([a-zA-Z0-9_]+)\}/g;

function placeholders(template: string) {
  return [...template.matchAll(PLACEHOLDER)].map((match) => match[1]).sort();
}

test.each(Object.entries(catalogs))(
  "%s has the same keys as en",
  (_, catalog) => {
    expect(Object.keys(catalog).sort()).toEqual(Object.keys(en).sort());
  },
);

test.each(Object.entries({ en, ...catalogs }))(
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
    for (const [key, value] of Object.entries(en)) {
      expect(placeholders(catalog[key as keyof typeof catalog]), key).toEqual(
        placeholders(value),
      );
    }
  },
);

test("translate uses the active locale and interpolates variables", () => {
  const key = "ui.errors.registryNoOwner";
  try {
    expect(translate(key, { key: "env_1" })).toBe(
      en[key].replace("{key}", "env_1"),
    );
    setActiveLocale("he");
    expect(translate(key, { key: "env_1" })).toBe(
      he[key].replace("{key}", "env_1"),
    );
  } finally {
    setActiveLocale("en");
  }
});
