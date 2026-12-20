import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "vitest";

const root = new URL("../..", import.meta.url).pathname;

test("System-scoped Run details preserve a safe return destination", () => {
  const page = readFileSync(`${root}src/app/runs/[runId]/page.tsx`, "utf8");

  assert.match(
    page,
    /const systemRuns = systemId[\s\S]*systemRunsPath\(workspaceName, systemId, workspaceId\)/,
    "System Run details should derive their fallback from the active System route",
  );
  assert.match(
    page,
    /systemRunHistoryReturnPath\([\s\S]*searchParameters\.get\("returnTo"\)/,
    "System Run details should validate a Run history return destination",
  );
  assert.match(
    page,
    /<Anchor component=\{Link\} href=\{returnPath\}/,
    "System Run details should expose a client-side return link",
  );
  assert.match(
    page,
    /t\("ui\.system\.runHistory"\)/,
    "a Run opened from history should use the localized history return label",
  );
  assert.match(
    page,
    /router\.push\(returnPath\)/,
    "deleting a scoped Run should preserve its validated return destination",
  );

  const screenshots = readFileSync(
    `${root}scripts/route-manifest/route-screenshot-manifest.mjs`,
    "utf8",
  );
  assert.match(
    screenshots,
    /\/workspace\/development\/systems\/demo-system\/runs\/run-demo/,
    "the workspace-scoped Run detail should have deterministic browser coverage",
  );
});
