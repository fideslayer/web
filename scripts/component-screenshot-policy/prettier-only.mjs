import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { format } from "prettier";
import { repoRoot } from "./paths.mjs";
import { isTypeOnlyRewire } from "./type-only-rewire.mjs";

export async function isPrettierOnly(baseRef, path) {
  if (!/\.(css|tsx?|jsx?)$/.test(path)) return false;
  try {
    const baseSource = execFileSync("git", ["show", `${baseRef}:${path}`], {
      cwd: repoRoot,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    const currentSource = readFileSync(resolve(repoRoot, path), "utf8");
    if (/\.tsx?$/.test(path) && isTypeOnlyRewire(baseSource, currentSource))
      return true;
    const formattedBaseSource = await format(baseSource, { filepath: path });
    return (
      readFileSync(resolve(repoRoot, path), "utf8") === formattedBaseSource
    );
  } catch {
    return false;
  }
}
