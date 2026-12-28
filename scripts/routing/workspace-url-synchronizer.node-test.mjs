import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const synchronizer = readFileSync(
  new URL(
    "../../src/app/authenticated-shell/WorkspaceUrlSynchronizer.tsx",
    import.meta.url,
  ),
  "utf8",
);

test("keeps confidence speedometer as a static product route", () => {
  assert.match(
    synchronizer,
    /location\.pathname === APP_PATHS\.confidenceSpeedometer/,
  );
});
