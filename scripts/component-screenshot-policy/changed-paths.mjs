import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { repoRoot } from "./paths.mjs";
import { isPrettierOnly } from "./prettier-only.mjs";
import { isSourceRewireOnly } from "./rewire/source-rewire.mjs";
import { normalizePath } from "./visual-scope.mjs";

export async function readChangedPaths(baseRef) {
  const output = execFileSync(
    "git",
    ["diff", "--name-status", `${baseRef}...HEAD`],
    {
      cwd: repoRoot,
      encoding: "utf8",
    },
  );
  const changedPaths = output
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const [status, ...paths] = line.split("\t");
      const path = paths.at(-1);
      return { status, path: normalizePath(path ?? "") };
    })
    .filter(
      ({ status, path }) =>
        status !== "D" && existsSync(resolve(repoRoot, path)),
    );
  return (
    await Promise.all(
      changedPaths.map(async ({ path }) => {
        if (isSourceRewireOnly(baseRef, path)) return null;
        if (await isPrettierOnly(baseRef, path)) return null;
        return path;
      }),
    )
  ).filter(Boolean);
}
