import test from "node:test";
import assert from "node:assert/strict";

import { evaluateScreenshotPolicy } from "./component-screenshot-policy.mjs";

test("global visual changes require at least one screenshot update", () => {
  const result = evaluateScreenshotPolicy([
    "src/theme.css",
    "src/components/ReportSurface/report-result.css",
  ]);

  assert.equal(result.ok, false);
  assert.deepEqual(result.missingGlobalScreenshots, ["src/theme.css"]);
});

test("component visual changes require a matching component screenshot update", () => {
  const result = evaluateScreenshotPolicy([
    "src/components/RunList/RunList.tsx",
    "src/components/FlowForm/screenshots/empty.png",
  ]);

  assert.equal(result.ok, false);
  assert.deepEqual(result.componentsMissingScreenshots, ["RunList"]);
});

test("matching screenshots satisfy component and global visual changes", () => {
  const result = evaluateScreenshotPolicy([
    "src/theme.css",
    "src/components/RunList/RunList.tsx",
    "src/components/RunList/screenshots/active-runs.png",
  ]);

  assert.equal(result.ok, true);
  assert.deepEqual(result.componentsMissingScreenshots, []);
  assert.deepEqual(result.missingGlobalScreenshots, []);
});

test("startup telemetry wiring does not require irrelevant visual screenshots", () => {
  const result = evaluateScreenshotPolicy([
    "src/main.tsx",
    "src/observability.ts",
  ]);

  assert.equal(result.ok, true);
});
