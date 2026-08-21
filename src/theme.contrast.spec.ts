import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// WCAG 2.1 SC 1.4.3 Contrast (Minimum), level AA, for normal-size text.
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

// Status text is only ever painted on its own status surface.
const STATUS_PAIRS = [
  ["--success-text", "--success-bg"],
  ["--warning-text", "--warning-bg"],
  ["--danger-text", "--danger-bg"],
  ["--danger-soft-text", "--danger-panel"],
  ["--initializing-text", "--initializing-bg"],
] as const;

function readCustomProperties(selector: string) {
  const selectorIndex = themeCss.indexOf(selector);
  if (selectorIndex === -1) throw new Error(`${selector} is missing`);
  const start = themeCss.indexOf("{", selectorIndex);
  const end = themeCss.indexOf("}", start);
  const declarations = themeCss.slice(start + 1, end);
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

// `src/theme.ts` defaults to the dark theme, so `:root` is the dark palette and
// the light palette is the opt-in override. Both ship to users, so both are
// asserted here — a browser audit that only exercises one theme cannot see a
// regression in the other.
const themes = [
  { name: "dark", properties: readCustomProperties(":root {") },
  {
    name: "light",
    properties: readCustomProperties(':root[data-theme="light"]'),
  },
] as const;

function requireColor(properties: Map<string, string>, token: string) {
  const value = properties.get(token);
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
