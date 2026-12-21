#!/usr/bin/env node
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { evaluateBundleBudget } from "./next-bundle-size.mjs";

const webRoot = fileURLToPath(new URL("../..", import.meta.url));
// The checks workflow builds into node_modules/.cache/next-prod; a local build uses .next.
const distDir = process.env.NEXT_DIST_DIR ?? ".next";
const readJson = (path) =>
  JSON.parse(readFileSync(join(webRoot, path), "utf8"));
const sizes = new Map();
const result = evaluateBundleBudget({
  appBuildManifest: readJson(`${distDir}/app-build-manifest.json`),
  reactLoadableManifest: readJson(`${distDir}/react-loadable-manifest.json`),
  cssFiles: readdirSync(join(webRoot, distDir, "static/css"))
    .filter((file) => file.endsWith(".css"))
    .map((file) => `static/css/${file}`),
  sizeOf: (file) => {
    if (!sizes.has(file))
      sizes.set(
        file,
        gzipSync(readFileSync(join(webRoot, distDir, file))).length,
      );
    return sizes.get(file);
  },
  // Measured 490.1 KiB gzip first-load JS at this head; the limit sits just above it.
  limits: { js: 494 * 1024, css: 500 * 1024, route: 1024 * 1024 },
});

for (const [kind, entry] of Object.entries(result)) {
  console.log(
    `${kind}: ${(entry.total / 1024).toFixed(1)} KiB gzip across ${entry.fileCount} assets (limit ${entry.limit / 1024} KiB)`,
  );
  if (!entry.ok) process.exitCode = 1;
}
