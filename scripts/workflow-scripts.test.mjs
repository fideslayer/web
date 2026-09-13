import { test } from "vitest";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const webRoot = resolve(import.meta.dirname, "..");
const workflowDirectory = join(webRoot, ".github", "workflows");

// `pnpm exec`, `pnpm install` and friends are pnpm's own subcommands rather
// than package scripts, so they are never expected in package.json.
const pnpmSubcommands = new Set(["exec", "install", "dlx", "add", "store"]);

const workflowFiles = readdirSync(workflowDirectory).filter((file) =>
  file.endsWith(".yml"),
);

const { scripts } = JSON.parse(
  readFileSync(join(webRoot, "package.json"), "utf8"),
);

function referencedScripts(workflow) {
  return [...workflow.matchAll(/\bpnpm(?: run)? ([a-z][a-z0-9:-]*)/g)]
    .map(([, script]) => script)
    .filter((script) => !pnpmSubcommands.has(script));
}

test("workflows only invoke package scripts that exist", () => {
  assert.ok(workflowFiles.length > 0, "expected workflow files to check");

  for (const file of workflowFiles) {
    const workflow = readFileSync(join(workflowDirectory, file), "utf8");
    const missing = referencedScripts(workflow).filter(
      (script) => !(script in scripts),
    );
    assert.deepEqual(missing, [], `${file} references missing scripts`);
  }
});

test("browser accessibility gates run on main pull requests with read-only permissions", () => {
  const workflow = readFileSync(
    join(workflowDirectory, "linecheck.yml"),
    "utf8",
  );
  assert.match(workflow, /pull_request:\n\s+branches: \[main\]/);
  assert.match(workflow, /permissions:\n\s+contents: read/);
  assert.match(workflow, /web-screenshots:\n\s+timeout-minutes: 60/);
  assert.doesNotMatch(workflow, /contents: write/);
  assert.doesNotMatch(workflow, /git push origin/);
  assert.match(workflow, /pnpm lint:a11y/);
  assert.match(workflow, /pnpm test/);
  assert.match(workflow, /pnpm audit:wcag/);
  assert.match(workflow, /playwright install --with-deps chromium/);
  assert.match(workflow, /actions\/checkout@v6/);
  assert.match(workflow, /actions\/setup-node@v6/);
  assert.match(workflow, /actions\/upload-artifact@v5/);
});

test("Web image validation audits WCAG on main pull requests and pushes", () => {
  const workflow = readFileSync(
    join(workflowDirectory, "web-image.yml"),
    "utf8",
  );
  assert.match(workflow, /pull_request:\n\s+branches: \[main\]/);
  assert.match(workflow, /push:\n\s+branches: \[main\]/);
  assert.match(workflow, /permissions:\n\s+contents: read/);
  assert.match(workflow, /corepack enable/);
  assert.match(workflow, /actions\/setup-node@v4/);
  assert.match(workflow, /pnpm install --frozen-lockfile/);
  assert.match(workflow, /playwright install --with-deps chromium/);
  assert.match(workflow, /pnpm audit:wcag/);
});
