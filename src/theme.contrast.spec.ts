import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const MINIMUM_CONTRAST = 4.5;
const themeCss = readFileSync(
  fileURLToPath(new URL("./theme.css", import.meta.url)),
  "utf8",
);

const TEXT_TOKENS = [
  "--text",
  "--muted",
  "--muted-dim",
  "--link",
  "--status-neutral-text",
] as const;

const SURFACE_TOKENS = ["--app-bg", "--panel", "--panel-raised"] as const;

const STATUS_PAIRS = [
  ["--success-text", "--success-bg"],
  ["--warning-text", "--warning-bg"],
  ["--danger-text", "--danger-bg"],
  ["--danger-soft-text", "--danger-panel"],
  ["--initializing-text", "--initializing-bg"],
] as const;

function readCustomProperties(selector: string, css = themeCss) {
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
    new URL(`../design-system/build/css/${name}.css`, import.meta.url),
    "utf8",
  );
  return {
    name,
    properties: new Map([
      ...readCustomProperties(`:root[data-theme="${name}"]`, css),
      ...readCustomProperties(":root {"),
      ...(name === "light"
        ? readCustomProperties(':root[data-theme="light"]')
        : []),
    ]),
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

it("maps all Web theme variables to their documented semantic tokens", () => {
  const documentation = readFileSync(
    new URL("../design-system/README.md", import.meta.url),
    "utf8",
  );
  const mappings = [
    ...documentation.matchAll(/\| `(--[\w-]+)` \| `(--fl-[\w-]+)` \|/g),
  ].map(([, alias, semantic]) => [alias, `var(${semantic})`]);
  expect(mappings).toHaveLength(30);
  const declarations = [...themeCss.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(
    ([, alias, value]) => [alias, value.trim()],
  );
  expect(declarations.sort()).toEqual(mappings.sort());
});

it.each([
  "src/main.tsx",
  ".storybook/preview.ts",
  "app/layout.next.tsx",
  "pages/_app.next.tsx",
])("loads shared CSS before Web aliases at %s", (entrypoint) => {
  const source = readFileSync(
    new URL(`../${entrypoint}`, import.meta.url),
    "utf8",
  );
  const sharedImport = source.indexOf('design-system/build/css/themes.css"');
  expect(sharedImport).toBeGreaterThanOrEqual(0);
  expect(source.indexOf('theme.css"')).toBeGreaterThan(sharedImport);
});
