import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "vitest";

const root = new URL("..", import.meta.url).pathname;

test("System-scoped Run details keep a visible return to their Runs board", () => {
  const page = readFileSync(`${root}src/app/runs/[runId]/page.tsx`, "utf8");

  assert.match(
    page,
    /const systemRuns = systemId[\s\S]*systemRunsPath\(workspaceName, systemId\)/,
    "System Run details should derive their return destination from the active System route",
  );
  assert.match(
    page,
    /<Anchor component=\{Link\} to=\{systemRuns\}/,
    "System Run details should expose a client-side return link",
  );
  assert.match(
    page,
    /t\("ui\.system\.backToRuns"\)/,
    "the return link should use the localized System Runs label",
  );
  assert.match(
    page,
    /navigate\(systemRuns \?\? APP_PATHS\.home\)/,
    "deleting a scoped Run should continue returning to that System's Runs board",
  );

  const screenshots = readFileSync(
    `${root}scripts/route-screenshots.mjs`,
    "utf8",
  );
  assert.match(
    screenshots,
    /\/workspace\/development\/systems\/demo-system\/runs\/run-demo/,
    "the workspace-scoped Run detail should have deterministic browser coverage",
  );
});
