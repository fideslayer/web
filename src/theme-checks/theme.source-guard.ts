import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { expect } from "vitest";
import { LEGACY_TOKEN_REPLACEMENTS } from "./theme.test-tokens";

const SHARED_LAYOUT_PROPERTY =
  /^\s*(?:gap|row-gap|column-gap|padding(?:-[\w]+)?|margin(?:-[\w]+)?|inset(?:-[\w]+)?|scroll-margin(?:-[\w]+)?|scroll-padding(?:-[\w]+)?|border(?:-[\w]+)?-radius)\s*:/;
const RAW_DIMENSION = /(?<![\w.-])\d+(?:\.\d+)?(?:rem|px)\b/;
const SHARED_STROKE_PROPERTY =
  /^\s*(?:border(?:-(?:top|right|bottom|left|inline(?:-start|-end)?|block(?:-start|-end)?))?(?:-width)?|outline(?:-width)?|stroke-width)\s*:/;
const RAW_SHARED_STROKE_WIDTH =
  /(?<![\w.-])(?:0\.0625rem|1px|0\.125rem|0\.1875rem|0\.4375rem|7px)\b/;
const SHARED_CONTROL_PROPERTY = /^\s*(?:min-)?(?:height|width)\s*:/;
const RAW_SHARED_CONTROL_DIMENSION =
  /(?<![\w.-])(?:1\.75rem|2rem|2\.25rem|2\.75rem|3rem)\b/;
const RAW_SHARED_MOTION =
  /(?<![\w.-])(?:120ms|160ms|220ms|0\.8s|900ms|1\.8s|ease|ease-in-out|linear)(?![\w-])/;
const RAW_SHARED_ELEVATION =
  /(?:0 1rem 2\.5rem rgb\(0 0 0 \/ 24%\)|0 1\.125rem 2\.75rem rgb\(0 0 0 \/ 14%\)|0 0\.75rem 1\.875rem rgba\(15, 23, 42, 0\.18\)|0 1\.5rem 5rem rgba\(2, 6, 23, 0\.45\))/;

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

export function assertNoRawSharedStrokeWidths(file: string, source: string) {
  for (const [index, line] of source.split("\n").entries()) {
    if (/border-width\s*:\s*\S+\s+\S+/.test(line)) continue;
    if (SHARED_STROKE_PROPERTY.test(line) && RAW_SHARED_STROKE_WIDTH.test(line))
      throw new Error(
        `${file}:${index + 1}: use a generated --fl-stroke-width-* token for shared stroke widths`,
      );
  }
}

export function assertNoRawSharedControlDimensions(
  file: string,
  source: string,
) {
  for (const [index, line] of source.split("\n").entries()) {
    if (
      SHARED_CONTROL_PROPERTY.test(line) &&
      RAW_SHARED_CONTROL_DIMENSION.test(line)
    )
      throw new Error(
        `${file}:${index + 1}: use a generated --fl-component-control-* token for shared controls and icons`,
      );
  }
}

export function assertNoRawSharedMotion(file: string, source: string) {
  for (const [index, line] of source.split("\n").entries()) {
    if (RAW_SHARED_MOTION.test(line))
      throw new Error(
        `${file}:${index + 1}: use generated --fl-motion-* tokens for reusable durations and easing`,
      );
  }
}

export function assertNoRawSharedElevation(file: string, source: string) {
  for (const [index, line] of source.split("\n").entries()) {
    if (RAW_SHARED_ELEVATION.test(line))
      throw new Error(
        `${file}:${index + 1}: use a generated --fl-elevation-* token for reusable elevation`,
      );
  }
}

function assertNoRawSharedLayoutRegressions() {
  const root = fileURLToPath(new URL("../..", import.meta.url));
  const diff = execFileSync(
    "git",
    ["diff", "--unified=0", "origin/develop...HEAD", "--", "src", "*.css"],
    { cwd: root, encoding: "utf8" },
  );
  let file = "unknown";
  const removedLines = new Set(
    diff
      .split("\n")
      .filter((line) => line.startsWith("-") && !line.startsWith("---"))
      .map((line) => line.slice(1).trim()),
  );
  for (const line of diff.split("\n")) {
    if (line.startsWith("+++ b/")) file = line.slice(6);
    if (line.startsWith("+") && !line.startsWith("+++")) {
      const added = line.slice(1);
      if (removedLines.has(added.trim())) continue;
      assertNoRawSharedLayoutDimensions(file, added);
      assertNoRawSharedStrokeWidths(file, added);
      assertNoRawSharedControlDimensions(file, added);
      if (file.endsWith(".css")) {
        assertNoRawSharedMotion(file, added);
        assertNoRawSharedElevation(file, added);
      }
    }
  }
}

export async function assertDirectSemanticTokenUse(
  themes: { properties: Map<string, string> }[],
) {
  const files = execFileSync(
    "git",
    ["ls-files", "--cached", "--others", "--exclude-standard"],
    {
      cwd: fileURLToPath(new URL("../..", import.meta.url)),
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
  const sources = await Promise.all(
    files.map(async (file) => ({
      file,
      source: await readFile(new URL(`../../${file}`, import.meta.url), "utf8"),
    })),
  );
  let references = 0;
  for (const { file, source } of sources) {
    const tokens = source.matchAll(/(--[\w-]+)["']?\s*:|var\(\s*(--[\w-]+)/g);
    for (const [, declaration, reference] of tokens) {
      const token = declaration ?? reference;
      expect(token, `${file}: ${token}`).not.toMatch(legacy);
      if (reference?.startsWith("--fl-")) {
        references++;
        for (const { properties } of themes)
          expect(properties.has(reference), `${file}: ${reference}`).toBe(true);
      }
    }
  }
  assertNoRawSharedLayoutRegressions();
  expect(references).toBeGreaterThan(0);
}
