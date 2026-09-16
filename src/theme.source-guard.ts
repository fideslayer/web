import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect } from "vitest";
import { LEGACY_TOKEN_REPLACEMENTS } from "./theme.test-tokens";

export function assertDirectSemanticTokenUse(
  themes: { properties: Map<string, string> }[],
) {
  const files = execFileSync(
    "git",
    ["ls-files", "--cached", "--others", "--exclude-standard"],
    {
      cwd: fileURLToPath(new URL("..", import.meta.url)),
      encoding: "utf8",
    },
  )
    .trim()
    .split("\n")
    .filter(
      (file) =>
        /\.(css|[cm]?[jt]sx?|html)$/.test(file) &&
        !file.startsWith("design-system/"),
    );
  const legacy = new RegExp(
    `(?:${LEGACY_TOKEN_REPLACEMENTS.map(([legacy]) => legacy).join("|")})(?![\\w-])`,
  );
  let references = 0;
  for (const file of files) {
    const source = readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
    const tokens = source.matchAll(/(--[\w-]+)["']?\s*:|var\(\s*(--[\w-]+)/g);
    for (const [, declaration, reference] of tokens) {
      const token = declaration ?? reference;
      expect(token, `${file}: ${token}`).not.toMatch(legacy);
      if (
        reference?.startsWith("--fl-color-") ||
        reference?.startsWith("--fl-layout-")
      ) {
        references++;
        for (const { properties } of themes)
          expect(properties.has(reference), `${file}: ${reference}`).toBe(true);
      }
    }
  }
  expect(references).toBeGreaterThan(0);
}
