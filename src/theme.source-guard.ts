import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect } from "vitest";
import { LEGACY_TOKEN_REPLACEMENTS } from "./theme.test-tokens";

const SHARED_LAYOUT_PROPERTY =
  /^\s*(?:gap|row-gap|column-gap|padding(?:-[\w]+)?|margin(?:-[\w]+)?|inset(?:-[\w]+)?|scroll-margin(?:-[\w]+)?|scroll-padding(?:-[\w]+)?|border(?:-[\w]+)?-radius)\s*:/;
const RAW_DIMENSION = /(?<![\w.-])\d+(?:\.\d+)?(?:rem|px)\b/;

export function assertNoRawSharedLayoutDimensions(
  file: string,
  source: string,
) {
  for (const [index, line] of source.split("\n").entries()) {
    if (SHARED_LAYOUT_PROPERTY.test(line) && RAW_DIMENSION.test(line))
      throw new Error(
        `${file}:${index + 1}: use a generated --fl-layout-* token for shared layout dimensions`,
      );
  }
}

function assertNoRawSharedLayoutRegressions() {
  const root = fileURLToPath(new URL("..", import.meta.url));
  const diff = execFileSync(
    "git",
    ["diff", "--unified=0", "origin/main...HEAD", "--", "src", "*.css"],
    { cwd: root, encoding: "utf8" },
  );
  let file = "unknown";
  for (const line of diff.split("\n")) {
    if (line.startsWith("+++ b/")) file = line.slice(6);
    if (line.startsWith("+") && !line.startsWith("+++"))
      assertNoRawSharedLayoutDimensions(file, line.slice(1));
  }
}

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
  assertNoRawSharedLayoutRegressions();
  expect(references).toBeGreaterThan(0);
}
