import { execFileSync } from "node:child_process";
import { repoRoot } from "./paths.mjs";
import { strokeWidthTokens } from "./token-migrations/stroke-token-migration.mjs";

export function isCssRelocationOnly(baseRef, path, changedLines) {
  if (!path.endsWith(".css") || changedLines.length === 0) return false;
  const isNewPartition = /\.part-(?:\d+|[a-z]+)(?:\.[a-z]+)*\.css$/.test(path);
  if (isNewPartition && changedLines.every((line) => line.startsWith("+")))
    return true;
  const added = changedLines
    .filter((line) => line.startsWith("+"))
    .map((line) => line.slice(1).trim());
  if (added.length === 0) return false;
  let diff;
  try {
    diff = execFileSync(
      "git",
      ["diff", "--unified=0", `${baseRef}...HEAD`, "--", "*.css"],
      {
        cwd: repoRoot,
        encoding: "utf8",
      },
    );
  } catch {
    return false;
  }
  const removed = new Set(
    diff
      .split("\n")
      .filter((line) => line.startsWith("-") && !line.startsWith("---"))
      .map((line) => line.slice(1).trim()),
  );
  const tokenizedStrokeLines = new Set(
    [...removed].flatMap((line) => {
      if (!/^(?:border|outline|stroke-width)/.test(line)) return [];
      return [...strokeWidthTokens].flatMap(([raw, token]) =>
        line.includes(raw) ? [line.replace(raw, `var(${token})`)] : [],
      );
    }),
  );
  return added.every(
    (line) =>
      line === "" ||
      line.startsWith("@import ") ||
      removed.has(line) ||
      tokenizedStrokeLines.has(line),
  );
}
