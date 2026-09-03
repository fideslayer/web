import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";

const source = readFileSync(
  resolve(import.meta.dirname, "..", "src", "apiRuns.ts"),
  "utf8",
);

test("starts a Flow Run through the Product API Flow contract", () => {
  assert.match(
    source,
    /`\/flows\/\$\{flowId\}\/runs`/,
    "run starts must use Product API's flow-scoped runs endpoint",
  );
  assert.doesNotMatch(
    source,
    /`\/runs\/\$\{flowId\}\/start`/,
    "run starts must not use the removed flow-start endpoint",
  );
});
