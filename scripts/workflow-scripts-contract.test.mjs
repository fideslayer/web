import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { test } from "vitest";

const workflowsDir = new URL("../.github/workflows/", import.meta.url);
const packageJson = new URL("../package.json", import.meta.url);

/**
 * The WCAG audit step in `linecheck.yml` referenced `pnpm test:wcag`, a script
 * that never existed — the real one is `audit:wcag`. Because CI is currently
 * `workflow_dispatch` only, the broken step went unnoticed. This contract keeps
 * every `pnpm <script>` invocation in a workflow pointing at a real script.
 */
test("workflows only invoke package scripts that exist", async () => {
  const { scripts } = JSON.parse(await readFile(packageJson, "utf8"));
  const declared = new Set(Object.keys(scripts));

  // Same-line only, so `cache: pnpm` followed by a YAML list item is not a match.
  // `pnpm exec <binary>` and `pnpm install` are not package scripts.
  const invocation =
    /\bpnpm(?:[ \t]+run)?[ \t]+(?!exec\b|install\b|dlx\b)(\w[\w:-]*)/g;

  const files = (await readdir(workflowsDir)).filter((name) =>
    /\.ya?ml$/.test(name),
  );
  assert.ok(files.length > 0, "expected at least one workflow file");

  const missing = [];
  for (const file of files) {
    const source = await readFile(new URL(file, workflowsDir), "utf8");
    for (const [, name] of source.matchAll(invocation)) {
      if (!declared.has(name)) missing.push(`${file}: pnpm ${name}`);
    }
  }

  assert.deepEqual(
    missing,
    [],
    `workflows reference undeclared package scripts:\n${missing.join("\n")}`,
  );
});
