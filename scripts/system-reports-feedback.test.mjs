import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";
import { readLocaleText } from "./locale-source.mjs";

const root = new URL("..", import.meta.url).pathname;
const source = (path) => readFileSync(join(root, "src", path), "utf8");

test("System Reports has recoverable loading and failure feedback", () => {
  const page = source("app/systems/[systemId]/reports/page.tsx");
  const translations = readLocaleText(join(root, "src"), "en");

  assert.match(
    page,
    /<Group aria-live="polite" gap="xs">[\s\S]*?<Loader size="sm" \/>/,
    "loading should be announced with a visible progress indicator",
  );
  assert.match(
    page,
    /reportsQuery\.isError[\s\S]*?role="alert"/,
    "a failed report request should be announced as an alert",
  );
  assert.match(
    page,
    /onClick=\{\(\) => void reportsQuery\.refetch\(\)\}/,
    "a failed report request should offer a retry action",
  );
  const flowCreationAction = source(
    "app/systems/[systemId]/reports/SystemReportFlowCreationAction.tsx",
  );
  assert.match(
    page,
    /<SystemReportFlowCreationAction newFlowPath=\{newFlowPath\} \/>/,
    "header and empty Report states should share the scoped Flow handoff",
  );
  assert.match(
    flowCreationAction,
    /if \(!newFlowPath\)[\s\S]*?ui\.system\.flowsWorkspaceRequired/,
    "a missing route Workspace should explain why Report-to-Flow actions are unavailable",
  );
  assert.match(
    flowCreationAction,
    /component=\{Link\}[\s\S]*?href=\{newFlowPath\}[\s\S]*?reportsCreateFlow/,
    "an available route Workspace should preserve the direct Flow creation action",
  );
  for (const key of [
    "ui.system.reportsLoadFailed",
    "ui.system.reportsLoadFailedDescription",
    "ui.system.reportsRetry",
  ]) {
    assert.match(
      translations,
      new RegExp(`"${key}"`, "g"),
      `${key} should remain translated`,
    );
  }
});
