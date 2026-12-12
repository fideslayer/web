import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";
import en from "./locales/en";
import es from "./locales/es";
import he from "./locales/he";
import hi from "./locales/hi";
import { setActiveLocale, translate } from "./locales";

// Enforces that every catalog in locales/ has non-empty values, and that each non-English
// catalog has en.json's keys and the same {placeholders} as en for each key.
const reference: Record<string, string> = en;
const catalogs: Record<string, Record<string, string>> = { es, he, hi };
const PLACEHOLDER = /\{([a-zA-Z0-9_]+)\}/g;
const CODES = ["en", "es", "he", "hi"];
// Keep in step with the area rule in CONTRIBUTING.md.
const MIN_AREA_KEYS = 8;
const localesDirectory = fileURLToPath(new URL("./locales", import.meta.url));

function placeholders(template: string) {
  return [...template.matchAll(PLACEHOLDER)].map((match) => match[1]).sort();
}

// Area = first two key segments. Small areas merge into the first-segment file.
function areaOf(key: string) {
  const parts = key.split(".");
  return parts.length >= 3 ? parts.slice(0, 2).join(".") : parts[0];
}

const areaSizes = new Map<string, number>();
for (const key of Object.keys(reference)) {
  areaSizes.set(areaOf(key), (areaSizes.get(areaOf(key)) ?? 0) + 1);
}

function expectedFileOf(key: string) {
  const area = areaOf(key);
  const name =
    (areaSizes.get(area) ?? 0) < MIN_AREA_KEYS ? key.split(".")[0] : area;
  return `${name}.json`;
}

// Maps each area file name to the keys that file holds.
type Layout = Record<string, Record<string, string>>;

function readLayout(code: string): Layout {
  const directory = join(localesDirectory, code);
  const layout: Layout = {};
  for (const file of readdirSync(directory).sort()) {
    if (!file.endsWith(".json")) continue;
    const keys: Record<string, string> = JSON.parse(
      readFileSync(join(directory, file), "utf8"),
    );
    layout[file] = keys;
  }
  return layout;
}

const layouts: Record<string, Layout> = {};
for (const code of CODES) layouts[code] = readLayout(code);

test.each(CODES.filter((code) => code !== "en"))(
  "%s has the same area files as en",
  (code) => {
    expect(Object.keys(layouts[code])).toEqual(Object.keys(layouts.en));
  },
);

test.each(CODES.filter((code) => code !== "en"))(
  "%s has the same keys in each area file as en",
  (code) => {
    for (const [file, keys] of Object.entries(layouts.en)) {
      expect(Object.keys(layouts[code][file] ?? {}).sort(), file).toEqual(
        Object.keys(keys).sort(),
      );
    }
  },
);

test.each(CODES)("%s has no key in two area files", (code) => {
  const seen = new Map<string, string>();
  for (const [file, keys] of Object.entries(layouts[code])) {
    for (const key of Object.keys(keys)) {
      expect(seen.get(key), key).toBeUndefined();
      seen.set(key, file);
    }
  }
});

test.each(CODES)("%s keeps each key in the file its area names", (code) => {
  for (const [file, keys] of Object.entries(layouts[code])) {
    for (const key of Object.keys(keys)) {
      expect(expectedFileOf(key), key).toBe(file);
    }
  }
});

test.each(Object.entries({ en: reference, ...catalogs }))(
  "%s has no empty values",
  (_, catalog) => {
    for (const [key, value] of Object.entries(catalog)) {
      expect(value.trim(), key).not.toBe("");
    }
  },
);

test.each(Object.entries(catalogs))(
  "%s has the same keys as en",
  (_, catalog) => {
    expect(Object.keys(catalog).sort()).toEqual(Object.keys(reference).sort());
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
