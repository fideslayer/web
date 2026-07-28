import test from "node:test";
import assert from "node:assert/strict";

import { evaluateScreenshotPolicy } from "./component-screenshot-policy.mjs";

test("global visual changes require at least one screenshot update", () => {
  const result = evaluateScreenshotPolicy([
    "apps/web/src/theme.css",
    "apps/web/src/components/DogfoodResultSurface/dogfood-result.css",
  ]);

  assert.equal(result.ok, false);
  assert.deepEqual(result.missingGlobalScreenshots, ["apps/web/src/theme.css"]);
});

test("component visual changes require a matching component screenshot update", () => {
  const result = evaluateScreenshotPolicy([
    "apps/web/src/components/RunList/RunList.tsx",
    "apps/web/src/components/FlowForm/screenshots/empty.png",
  ]);

  assert.equal(result.ok, false);
  assert.deepEqual(result.componentsMissingScreenshots, ["RunList"]);
});

test("matching screenshots satisfy component and global visual changes", () => {
  const result = evaluateScreenshotPolicy([
    "apps/web/src/theme.css",
    "apps/web/src/components/RunList/RunList.tsx",
    "apps/web/src/components/RunList/screenshots/active-runs.png",
  ]);

  assert.equal(result.ok, true);
  assert.deepEqual(result.componentsMissingScreenshots, []);
  assert.deepEqual(result.missingGlobalScreenshots, []);
});
