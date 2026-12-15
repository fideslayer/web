import { assertDirectSemanticTokenUse } from "./theme.source-guard";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
const MINIMUM_CONTRAST = 4.5;
const themeCss = readFileSync(
  fileURLToPath(new URL("../theme.css", import.meta.url)),
  "utf8",
);

const TEXT_TOKENS = [
  "--fl-color-text-default",
  "--fl-color-text-muted",
  "--fl-color-link-default",
  "--fl-color-status-neutral-text",
] as const;

const SURFACE_TOKENS = [
  "--fl-color-bg-default",
  "--fl-color-bg-subtle",
  "--fl-color-bg-inset",
] as const;
const STATUS_PAIRS = [
  ["--fl-color-status-success-text", "--fl-color-status-success-bg"],
  ["--fl-color-status-warning-text", "--fl-color-status-warning-bg"],
  ["--fl-color-status-danger-text", "--fl-color-status-danger-bg"],
  ["--fl-color-status-danger-text-soft", "--fl-color-status-danger-panel"],
  ["--fl-color-status-initializing-text", "--fl-color-status-initializing-bg"],
] as const;

function readCustomProperties(selector: string, css: string) {
  const selectorIndex = css.indexOf(selector);
  if (selectorIndex === -1) throw new Error(`${selector} is missing`);
  const start = css.indexOf("{", selectorIndex);
  const end = css.indexOf("}", start);
  const declarations = css.slice(start + 1, end);
  const properties = new Map<string, string>();
  for (const [, name, value] of declarations.matchAll(
    /(--[\w-]+):\s*([^;]+);/g,
  )) {
    properties.set(name, value.trim());
  }
  return properties;
}

function relativeLuminance(hex: string) {
  const digits = hex.replace("#", "");
  const expanded =
    digits.length === 3
      ? digits
          .split("")
          .map((digit) => digit + digit)
          .join("")
      : digits;
  const channels = [0, 2, 4].map(
    (offset) => Number.parseInt(expanded.slice(offset, offset + 2), 16) / 255,
  );
  const [red, green, blue] = channels.map((channel) =>
    channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrastRatio(foreground: string, background: string) {
  const [lighter, darker] = [
    relativeLuminance(foreground),
    relativeLuminance(background),
  ].sort((first, second) => second - first);
  return (lighter + 0.05) / (darker + 0.05);
}

const themes = ["dark", "light"].map((name) => {
  const css = readFileSync(
    new URL(`../../design-system/build/css/${name}.css`, import.meta.url),
    "utf8",
  );
  return {
    name,
    properties: readCustomProperties(`:root[data-theme="${name}"]`, css),
  };
});

function requireColor(properties: Map<string, string>, token: string) {
  let value = properties.get(token);
  const visited = new Set([token]);
  while (value?.startsWith("var(")) {
    const reference = value.slice(4, -1).trim();
    if (visited.has(reference))
      throw new Error(`Circular color alias: ${token}`);
    visited.add(reference);
    value = properties.get(reference);
  }
  if (!value) throw new Error(`${token} is missing`);
  if (!/^#[\da-f]{3,8}$/i.test(value))
    throw new Error(`${token} is not a plain hex color: ${value}`);
  return value;
}

describe.each(themes)("$name theme palette", ({ properties }) => {
  it.each(
    TEXT_TOKENS.flatMap((text) =>
      SURFACE_TOKENS.map((surface) => ({ text, surface })),
    ),
  )("$text meets AA contrast on $surface", ({ text, surface }) => {
    const ratio = contrastRatio(
      requireColor(properties, text),
      requireColor(properties, surface),
    );
    expect(ratio).toBeGreaterThanOrEqual(MINIMUM_CONTRAST);
  });

  it.each(STATUS_PAIRS.map(([text, surface]) => ({ text, surface })))(
    "$text meets AA contrast on $surface",
    ({ text, surface }) => {
      const ratio = contrastRatio(
        requireColor(properties, text),
        requireColor(properties, surface),
      );
      expect(ratio).toBeGreaterThanOrEqual(MINIMUM_CONTRAST);
    },
  );
});

// The token scan reads every tracked source file synchronously: about 10 s at load 19, more under load.
// The 60 s limit covers host load 50-70; the logged duration shows the real cost of the scan.
it("uses generated semantic tokens directly without legacy declarations or references", () => {
  const started = performance.now();
  assertDirectSemanticTokenUse(themes);
  console.log(`token scan: ${Math.round(performance.now() - started)} ms`);
  expect(themeCss).not.toMatch(/--[\w-]+\s*:/);
}, 60_000);

it.each([
  ".storybook/preview.ts",
  "app/layout.next.tsx",
  "pages/_app.next.tsx",
])("loads shared CSS before Web theme state at %s", (entrypoint) => {
  const source = readFileSync(
    new URL(`../../${entrypoint}`, import.meta.url),
    "utf8",
  );
  const sharedImport = source.indexOf('design-system/build/css/themes.css"');
  expect(sharedImport).toBeGreaterThanOrEqual(0);
  expect(source.indexOf('theme.css"')).toBeGreaterThan(sharedImport);
});
